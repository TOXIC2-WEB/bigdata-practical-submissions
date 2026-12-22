'use strict';

const express = require('express');
const Pitch = require('../models/Pitch');

const router = express.Router();

// A MongoDB ObjectId is exactly 24 hex characters.
// Anything else is a malformed id -> 400 (not 404).
const OBJECT_ID = /^[0-9a-fA-F]{24}$/;

const FIELDS = [
  { key: 'name', label: 'اسم الملعب', required: 'اسم الملعب مطلوب', blank: 'اسم الملعب لا يمكن أن يكون فارغًا' },
  { key: 'area', label: 'المنطقة', required: 'المنطقة مطلوبة', blank: 'المنطقة لا يمكن أن تكون فارغة' },
  { key: 'pricePerHour', label: 'سعر الساعة', required: 'سعر الساعة مطلوب', blank: 'سعر الساعة مطلوب' },
  { key: 'phone', label: 'رقم الهاتف', required: 'رقم الهاتف مطلوب', blank: 'رقم الهاتف لا يمكن أن يكون فارغًا' },
];

function rejectBadId(req, res) {
  if (!OBJECT_ID.test(req.params.id)) {
    res.status(400).json({ message: 'معرّف غير صالح (ID غير صحيح)' });
    return true;
  }
  return false;
}

/**
 * Validate the request body.
 * partial = false -> POST: every field is required.
 * partial = true  -> PATCH: only the fields that were sent are checked.
 */
function validate(body, { partial }) {
  const errors = [];
  const data = {};

  for (const field of FIELDS) {
    const value = body[field.key];
    const provided = value !== undefined && value !== null;
    const blank = provided && typeof value === 'string' && value.trim() === '';

    if (!provided || blank) {
      if (!partial) errors.push(field.required);
      else if (blank) errors.push(field.blank);
      continue;
    }

    if (field.key === 'pricePerHour') {
      const num = Number(value);
      if (!Number.isFinite(num)) errors.push('سعر الساعة يجب أن يكون رقمًا');
      else if (num < 0) errors.push('سعر الساعة لا يمكن أن يكون سالبًا');
      else data[field.key] = num;
    } else {
      data[field.key] = String(value).trim();
    }
  }

  return { errors, data };
}

// GET /api/pitches - list all
router.get('/', async (req, res, next) => {
  try {
    const pitches = await Pitch.find().sort({ createdAt: -1, _id: -1 }).lean();
    res.json(pitches);
  } catch (err) {
    next(err);
  }
});

// POST /api/pitches - create
router.post('/', async (req, res, next) => {
  const { errors, data } = validate(req.body || {}, { partial: false });
  if (errors.length) {
    return res.status(400).json({ message: errors.join('، '), errors });
  }
  try {
    const created = await Pitch.create(data);
    res.status(201).json(created);

const express = require('express');
const Pitch = require('../models/Pitch');

const router = express.Router();

// A MongoDB ObjectId is exactly 24 hex characters.
// Anything else is a malformed id -> 400 (not 404).
const OBJECT_ID = /^[0-9a-fA-F]{24}$/;

const FIELDS = [
  { key: 'name', label: 'اسم الملعب', required: 'اسم الملعب مطلوب', blank: 'اسم الملعب لا يمكن أن يكون فارغًا' },
  { key: 'area', label: 'المنطقة', required: 'المنطقة مطلوبة', blank: 'المنطقة لا يمكن أن تكون فارغة' },
  { key: 'pricePerHour', label: 'سعر الساعة', required: 'سعر الساعة مطلوب', blank: 'سعر الساعة مطلوب' },
  { key: 'phone', label: 'رقم الهاتف', required: 'رقم الهاتف مطلوب', blank: 'رقم الهاتف لا يمكن أن يكون فارغًا' },
];

function rejectBadId(req, res) {
  if (!OBJECT_ID.test(req.params.id)) {
    res.status(400).json({ message: 'معرّف غير صالح (ID غير صحيح)' });
    return true;
  }
  return false;
}

/**
 * Validate the request body.
 * partial = false -> POST: every field is required.
 * partial = true  -> PATCH: only the fields that were sent are checked.
 */
function validate(body, { partial }) {
  const errors = [];
  const data = {};

  for (const field of FIELDS) {
    const value = body[field.key];
    const provided = value !== undefined && value !== null;
    const blank = provided && typeof value === 'string' && value.trim() === '';

    if (!provided || blank) {
      if (!partial) errors.push(field.required);
      else if (blank) errors.push(field.blank);
      continue;
    }

    if (field.key === 'pricePerHour') {
      const num = Number(value);
      if (!Number.isFinite(num)) errors.push('سعر الساعة يجب أن يكون رقمًا');
      else if (num < 0) errors.push('سعر الساعة لا يمكن أن يكون سالبًا');
      else data[field.key] = num;
    } else {
      data[field.key] = String(value).trim();
    }
  }

  return { errors, data };
}

// GET /api/pitches - list all
router.get('/', async (req, res, next) => {
  try {
    const pitches = await Pitch.find().sort({ createdAt: -1, _id: -1 }).lean();
    res.json(pitches);
  } catch (err) {
    next(err);
  }
});

// POST /api/pitches - create
router.post('/', async (req, res, next) => {
  const { errors, data } = validate(req.body || {}, { partial: false });
  if (errors.length) {
    return res.status(400).json({ message: errors.join('، '), errors });
  }
  try {
    const created = await Pitch.create(data);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/pitches/:id - update
router.patch('/:id', async (req, res, next) => {
  if (rejectBadId(req, res)) return;

  const body = req.body || {};
  const sentSomething = FIELDS.some((field) => body[field.key] !== undefined);
  if (!sentSomething) {
    return res.status(400).json({ message: 'لا توجد بيانات للتعديل' });
  }

  const { errors, data } = validate(body, { partial: true });
  if (errors.length) {
    return res.status(400).json({ message: errors.join('، '), errors });
  }

  try {
    const updated = await Pitch.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return res.status(404).json({ message: 'الملعب غير موجود' });
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/pitches/:id - delete
router.delete('/:id', async (req, res, next) => {
  if (rejectBadId(req, res)) return;

  try {
    const deleted = await Pitch.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'الملعب غير موجود' });
    }
    res.json({ message: 'تم الحذف بنجاح', deleted });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
