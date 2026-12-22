const router = require('express').Router();
const Movie = require('./model');
const validateMovie = require('./validate');

const notFound = (res) => res.status(404).json({ message: 'Movie not found' });

router.param('id', (req, res, next, id) => {
  if (!/^[a-f\d]{24}$/i.test(id)) return res.status(400).json({ message: 'Invalid movie id' });
  next();
});

router.get('/', async (req, res) => {
  res.json(await Movie.find().sort({ createdAt: -1 }));
});

router.post('/', async (req, res) => {
  const { data, errors } = validateMovie(req.body);
  if (errors.length) return res.status(400).json({ message: errors.join(', ') });
  res.status(201).json(await Movie.create(data));
});

router.patch('/:id', async (req, res) => {
  const { data, errors } = validateMovie(req.body, true);
  if (errors.length) return res.status(400).json({ message: errors.join(', ') });
  const movie = await Movie.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
  if (!movie) return notFound(res);
  res.json(movie);
});

router.delete('/:id', async (req, res) => {
  const movie = await Movie.findByIdAndDelete(req.params.id);
  if (!movie) return notFound(res);
  res.json({ message: 'Movie deleted' });
});

module.exports = router;
