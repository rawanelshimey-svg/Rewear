const mongoose = require('mongoose');
const SwapRequest = require('../models/SwapRequest');
const Clothing = require('../models/Clothing');
const Notification = require('../models/Notification');

async function createNotificationSafely(notification) {
  try {
    await Notification.create(notification);
  } catch (error) {
    // A notification failure must not undo a valid swap request.
    console.error('Notification creation failed:', error.message);
  }
}
const validId = id => typeof id === 'string' && /^[a-f\d]{24}$/i.test(id);
const userId = req => String(req.user?._id || req.user?.id || req.userId || '');
const fail = (res, code, message) => res.status(code).json({message});
const validMessage = message => typeof message === 'string' && message.length <= 500;
const handler = fn => async (req, res) => {
  try {
    const requester = userId(req);
    if (!validId(requester)) return fail(res, 401, 'Please login first');
    return await fn(req, res, requester);
  } catch (error) {
    console.error(error);
    if (error.code === 11000) return fail(res, 409, 'Duplicate swap request');
    return fail(res, 500, 'Swap request operation failed');
  }
};

// Send a swap request
exports.createSwapRequest = handler(async (req, res, requester) => {
  const {offeredClothing, requestedClothing, message = ''} = req.body;
  if (!validId(offeredClothing) || !validId(requestedClothing)) return fail(res, 400, 'Invalid clothing ID');
  if (!validMessage(message)) return fail(res, 400, 'Message must be text of at most 500 characters');
  const [offered, requested] = await Promise.all([Clothing.findById(offeredClothing), Clothing.findById(requestedClothing)]);
  if (!offered || !requested) return fail(res, 404, 'Clothing item not found');
  if (String(offered.owner) !== requester) return fail(res, 403, 'You can only offer your own clothing');
  if (requested.privateOffer === true) return fail(res, 404, 'Clothing item not found');
  if (String(requested.owner) === requester) return fail(res, 400, 'You cannot request your own clothing');
  if (offered.availability !== true || requested.availability !== true) return fail(res, 400, 'Clothing is not available');
  const existing = await SwapRequest.findOne({requester, offeredClothing, requestedClothing, status: 'pending'});
  if (existing) return fail(res, 409, 'Swap request already exists');

  // Do not allow the same clothing item to be involved in multiple active swaps.
  const itemAlreadyInActiveSwap = await SwapRequest.findOne({
    status: { $in: ['pending', 'accepted'] },
    $or: [
      { offeredClothing: { $in: [offeredClothing, requestedClothing] } },
      { requestedClothing: { $in: [offeredClothing, requestedClothing] } }
    ]
  }).select('_id');

  if (itemAlreadyInActiveSwap) {
    return fail(res, 409, 'One of these items is already part of an active swap request');
  }

  const request = await SwapRequest.create({requester, receiver: requested.owner, offeredClothing, requestedClothing, message, status: 'pending'});

  await createNotificationSafely({
    recipient: requested.owner,
    actor: requester,
    type: 'swap_request',
    swapRequest: request._id
  });

  return res.status(201).json(request);
});

// View sent requests
exports.getSentRequests = handler(async (req, res, requester) => {
  const requests = await SwapRequest.find({requester})
    .populate('receiver', 'name profileImage')
    .populate('offeredClothing')
    .populate('requestedClothing')
    .sort({createdAt: -1});
  return res.json(requests);
});

async function getPending(req, res, requester) {
  if (!validId(req.params.id)) { fail(res, 400, 'Invalid request ID'); return null; }
  const request = await SwapRequest.findById(req.params.id);
  if (!request) { fail(res, 404, 'Swap request not found'); return null; }
  if (String(request.requester) !== requester) { fail(res, 403, 'This is not your request'); return null; }
  if (request.status !== 'pending') { fail(res, 409, 'Only pending requests can be changed'); return null; }
  return request;
}

// Edit offered clothing and message
exports.updateSwapRequest = handler(async (req, res, requester) => {
  const request = await getPending(req, res, requester);
  if (!request) return;
  const offeredId = req.body.offeredClothing ?? String(request.offeredClothing);
  const {message} = req.body;
  if (!validId(offeredId)) return fail(res, 400, 'Invalid clothing ID');
  if (message !== undefined && !validMessage(message)) return fail(res, 400, 'Message must be text of at most 500 characters');
  const [offered, requested] = await Promise.all([Clothing.findById(offeredId), Clothing.findById(request.requestedClothing)]);
  if (!offered || !requested || requested.privateOffer === true || String(offered.owner) !== requester || String(requested.owner) !== String(request.receiver) || offered.availability !== true || requested.availability !== true) return fail(res, 400, 'Invalid or unavailable clothing');
  const duplicate = await SwapRequest.findOne({_id: {$ne: request._id}, requester, offeredClothing: offeredId, requestedClothing: request.requestedClothing, status: 'pending'});
  if (duplicate) return fail(res, 409, 'An identical pending request already exists');
  const updates = {offeredClothing: offeredId};
  if (message !== undefined) updates.message = message;
  const updated = await SwapRequest.findOneAndUpdate({_id: request._id, requester, status: 'pending'}, {$set: updates}, {new: true, runValidators: true});
  if (!updated) return fail(res, 409, 'Request is no longer pending');
  return res.json(updated);
});

// Cancel a pending request, preserving its history
exports.cancelSwapRequest = handler(async (req, res, requester) => {
  const request = await getPending(req, res, requester);
  if (!request) return;
  const updated = await SwapRequest.findOneAndUpdate({_id: request._id, requester, status: 'pending'}, {$set: {status: 'cancelled'}}, {new: true, runValidators: true});
  if (!updated) return fail(res, 409, 'Request is no longer pending');
  return res.json(updated);
});
