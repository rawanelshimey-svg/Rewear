const Clothing = require('../models/Clothing');
const SwapRequest = require('../models/SwapRequest');
const Wishlist = require('../models/Wishlist');
const Collection = require('../models/Collection');
const SwipeAction = require('../models/SwipeAction');
const Match = require('../models/Match');

// Move the existing record, never clone it. Run inside the exchange transaction.
async function transferPiece({ itemId, from, to, exchangeId, session }) {
  if (!itemId || String(from) === String(to)) throw new Error('OWNERSHIP_CONFLICT');
  const result = await Clothing.updateOne(
    { _id: itemId, owner: from, availability: false, lastOwnershipTransfer: { $ne: exchangeId } },
    { $set: { owner: to, availability: true, privateOffer: true, lastOwnershipTransfer: exchangeId } },
    { session }
  );
  if (result.modifiedCount !== 1) throw new Error('OWNERSHIP_CONFLICT');
  // Previous public saves and interests must not expose the newly private item.
  await Wishlist.deleteMany({ clothing: itemId }, { session });
  await Collection.updateMany({ items: itemId }, { $pull: { items: itemId } }, { session });
  await SwipeAction.deleteMany({ clothing: itemId }, { session });
  await Match.deleteMany({ $or: [{ itemA: itemId }, { itemB: itemId }] }, { session });
  // Pending requests for the previous owner cannot be accepted after the transfer.
  await SwapRequest.updateMany({ _id: { $ne: exchangeId }, status: 'pending', $or: [{ offeredClothing: itemId }, { requestedClothing: itemId }] }, { $set: { status: 'cancelled' } }, { session });
}

async function transferExchangePieces(request, session) {
  if (String(request.offeredClothing) === String(request.requestedClothing)) throw new Error('OWNERSHIP_CONFLICT');
  await transferPiece({ itemId: request.offeredClothing, from: request.requester, to: request.receiver, exchangeId: request._id, session });
  await transferPiece({ itemId: request.requestedClothing, from: request.receiver, to: request.requester, exchangeId: request._id, session });
}

module.exports = { transferPiece, transferExchangePieces };
