const mongoose = require('mongoose');
const Clothing = require('../models/Clothing');
const SwapRequest = require('../models/SwapRequest');
const Wishlist = require('../models/Wishlist');
const Collection = require('../models/Collection');
const SwipeAction = require('../models/SwipeAction');
const Match = require('../models/Match');

const activeQuery = ids => ({status: {$in: ['pending', 'accepted']}, $or: [{offeredClothing: {$in: ids}}, {requestedClothing: {$in: ids}}]});
async function getCloset(req, res) {
  try {
    const items = await Clothing.find({owner: req.userId}).sort({createdAt: -1}).lean();
    const ids = items.map(i => i._id);
    const swaps = await SwapRequest.find(activeQuery(ids)).select('status offeredClothing requestedClothing').lean();
    const active = new Map();
    for (const swap of swaps) for (const id of [swap.offeredClothing, swap.requestedClothing]) {
      const key = String(id);
      if (active.get(key) !== 'accepted') active.set(key, swap.status);
    }
    res.set('Cache-Control', 'no-store');
    return res.json(items.map(i => ({...i, wardrobeRequestStatus: active.get(String(i._id)) || null})));
  } catch (e) { console.error('Closet:', e.message); return res.status(500).json({message: 'Could not load wardrobe.'}); }
}
async function setVisibility(req, res) {
  const id = req.params.id;
  const listed = req.body?.listed;
  if (!mongoose.isObjectIdOrHexString(id) || typeof listed !== 'boolean') return res.status(400).json({message:'Invalid listing status.'});
  let session;
  try {
    session = await mongoose.startSession();
    let updated;
    await session.withTransaction(async () => {
      const item = await Clothing.findOne({_id:id, owner:req.userId}).session(session);
      if (!item) throw Object.assign(new Error('Piece not found.'), {http:404});
      if (item.availability !== true || await SwapRequest.exists(activeQuery([item._id])).session(session)) throw Object.assign(new Error('This piece is unavailable or involved in an active request.'), {http:409});
      if ((item.privateOffer !== true) === listed) { updated = item; return; }
      item.privateOffer = !listed;
      updated = await item.save({session});
      if (!listed) {
        // Same privacy cleanup as the completed ownership transfer service.
        await Wishlist.deleteMany({clothing:item._id}, {session});
        await Collection.updateMany({items:item._id}, {$pull:{items:item._id}}, {session});
        await SwipeAction.deleteMany({clothing:item._id}, {session});
        await Match.deleteMany({$or:[{itemA:item._id},{itemB:item._id}]}, {session});
      }
    });
    return res.json(updated);
  } catch (e) { if (!e.http) console.error('Closet visibility:', e.message); return res.status(e.http || 500).json({message:e.http ? e.message : 'Could not change listing status.'}); }
  finally { if (session) await session.endSession(); }
}
module.exports = { getCloset, setVisibility };
