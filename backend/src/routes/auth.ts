import { Router } from 'express';
import { prisma } from '../index';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// Guest Login
router.post('/guest', async (req, res) => {
  try {
    const { gender, countryCode, language } = req.body;
    
    // Generate a random anonymous username
    const animals = ['Fox', 'Tiger', 'Panda', 'Wolf', 'Lion', 'Bear', 'Eagle'];
    const randomAnimal = animals[Math.floor(Math.random() * animals.length)];
    const username = `Anonymous ${randomAnimal} ${Math.floor(Math.random() * 10000)}`;

    const user = await prisma.user.create({
      data: {
        role: 'GUEST',
        username,
        gender,
        countryCode,
        language
      }
    });

    // In a real app, you would sign a JWT here
    // const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET);

    res.json({ user, token: 'placeholder-jwt-token' });
  } catch (error) {
    console.error('Error in guest login:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
