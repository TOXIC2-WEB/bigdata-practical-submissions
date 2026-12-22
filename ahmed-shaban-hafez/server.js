// مشروع Big Data العملي
// قائمة ملاعب كرة القدم - Node.js + Express + MongoDB

require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pitch_booking';

app.use(express.json());
app.use(express.static('public'));

// شكل الملعب في الداتابيز
const pitchSchema = new mongoose.Schema({
  name: { type: String, required: true },
  area: { type: String, required: true },
  pricePerHour: { type: Number, required: true },
  phone: { type: String, required: true },
});

const Pitch = mongoose.model('Pitch', pitchSchema);

// كام ملعب في الاول لو الداتابيز فاضية
const startPitches = [
  { name: 'ملعب النجوم', area: 'المنصورة - المشاية', pricePerHour: 250, phone: '01012345678' },
  { name: 'ملعب الاهلي الصغير', area: 'طلخا - شارع البحر', pricePerHour: 180, phone: '01198765432' },
  { name: 'ملعب السلام', area: 'محلة دمنة - وسط البلد', pricePerHour: 150, phone: '01234567890' },
  { name: 'ملعب الجوهرة', area: 'المنصورة - توريل', pricePerHour: 320, phone: '01555667788' },
];

async function addStartData() {
  const count = await Pitch.countDocuments();
  if (count === 0) {
    await Pitch.insertMany(startPitches);
    console.log('start data added');
  }
}

// كل الملاعب
app.get('/api/pitches', async (req, res) => {
  try {
    const pitches = await Pitch.find().sort({ createdAt: -1 });
    res.json(pitches);
  } catch (err) {
    res.status(500).json({ message: 'حصل خطأ في السيرفر' });
  }
});

// نضيف ملعب جديد
app.post('/api/pitches', async (req, res) => {
  const name = req.body.name;
  const area = req.body.area;
  const pricePerHour = req.body.pricePerHour;
  const phone = req.body.phone;

  // لو حقل ناقص نرجع 400
  if (!name || !area || !phone || pricePerHour === undefined || pricePerHour === '') {
    return res.status(400).json({ message: 'كل الحقول مطلوبة' });
  }

  if (isNaN(pricePerHour) || Number(pricePerHour) < 0) {
    return res.status(400).json({ message: 'سعر الساعة لازم يكون رقم موجب' });
  }

  try {
    const pitch = await Pitch.create({
      name: name,
      area: area,
      pricePerHour: Number(pricePerHour),
      phone: phone,
    });
    res.status(201).json(pitch);
  } catch (err) {
    res.status(400).json({ message: 'الملعب مش اتحفظ' });
  }
});

// نعدل ملعب
app.patch('/api/pitches/:id', async (req, res) => {
  // الايدي لازم 24 حرف hex
  if (!/^[0-9a-fA-F]{24}$/.test(req.params.id)) {
    return res.status(400).json({ message: 'الايدي غلط' });
  }

  const update = {};
  if (req.body.name) update.name = req.body.name;
  if (req.body.area) update.area = req.body.area;
  if (req.body.phone) update.phone = req.body.phone;

  if (req.body.pricePerHour !== undefined && req.body.pricePerHour !== '') {
    if (isNaN(req.body.pricePerHour) || Number(req.body.pricePerHour) < 0) {
      return res.status(400).json({ message: 'سعر الساعة لازم يكون رقم موجب' });
    }
    update.pricePerHour = Number(req.body.pricePerHour);
  }

  try {
    const pitch = await Pitch.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!pitch) {
      return res.status(404).json({ message: 'الملعب مش موجود' });
    }
    res.json(pitch);
  } catch (err) {
    res.status(500).json({ message: 'حصل خطأ في السيرفر' });
  }
});

// نحذف ملعب
app.delete('/api/pitches/:id', async (req, res) => {
  if (!/^[0-9a-fA-F]{24}$/.test(req.params.id)) {
    return res.status(400).json({ message: 'الايدي غلط' });
  }

  try {
    const pitch = await Pitch.findByIdAndDelete(req.params.id);
    if (!pitch) {
      return res.status(404).json({ message: 'الملعب مش موجود' });
    }
    res.json({ message: 'تم الحذف' });
  } catch (err) {
    res.status(500).json({ message: 'حصل خطأ في السيرفر' });
  }
});

// نشغل السيرفر بعد ما نتصل بالداتابيز
mongoose
  .connect(MONGODB_URI)
  .then(async () => {
    console.log('connected to mongo');
    await addStartData();
    app.listen(PORT, function () {
      console.log('server is running on port ' + PORT);
    });
  })
  .catch(function (err) {
    console.log('mongo error: ' + err.message);
  });
