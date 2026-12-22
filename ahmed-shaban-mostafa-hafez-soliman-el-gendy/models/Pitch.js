'use strict';

const mongoose = require('mongoose');

const pitchSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'اسم الملعب مطلوب'],
      trim: true,
      maxlength: [80, 'اسم الملعب طويل جدًا'],
    },
    area: {
      type: String,
      required: [true, 'المنطقة مطلوبة'],
      trim: true,
      maxlength: [80, 'اسم المنطقة طويل جدًا'],
    },
    pricePerHour: {
      type: Number,
      required: [true, 'سعر الساعة مطلوب'],
      min: [0, 'سعر الساعة لا يمكن أن يكون سالبًا'],
    },
    phone: {
      type: String,
      required: [true, 'رقم الهاتف مطلوب'],
      trim: true,
      maxlength: [20, 'رقم الهاتف طويل جدًا'],
    },
  },
  {
    timestamps: true,
    // keep the API output clean (no internal __v field)
    toJSON: {
      versionKey: false,
      transform: (doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

module.exports = mongoose.model('Pitch', pitchSchema);
