import { Router } from 'express';
import prisma from '../db';

const router = Router();

router.get('/project/:projectId', async (req, res) => {
  try {
    const insights = await prisma.insight.findMany({
      where: { projectId: req.params.projectId },
      orderBy: {
        createdAt: 'desc',
      },
    });
    res.json(insights);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch insights' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { projectId, title, content } = req.body;
    const insight = await prisma.insight.create({
      data: {
        projectId,
        title,
        content,
      },
    });
    res.status(201).json(insight);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create insight' });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const { title, content } = req.body;
    const insight = await prisma.insight.update({
      where: { id: req.params.id },
      data: {
        ...(title && { title }),
        ...(content !== undefined && { content }),
      },
    });
    res.json(insight);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update insight' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await prisma.insight.delete({
      where: { id: req.params.id },
    });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete insight' });
  }
});

export default router;
