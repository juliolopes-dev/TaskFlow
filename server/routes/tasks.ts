import { Router } from 'express';
import prisma from '../db';
import { Priority } from '../../generated/prisma';

const router = Router();

router.get('/project/:projectId', async (req, res) => {
  try {
    const tasks = await prisma.task.findMany({
      where: { projectId: req.params.projectId },
      orderBy: [
        { order: 'asc' },
        { createdAt: 'desc' },
      ],
    });
    res.json(tasks);
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { projectId, title, description, priority, dueDate } = req.body;
    
    // Converter priority de lowercase para uppercase
    const priorityMap: Record<string, Priority> = {
      'low': Priority.LOW,
      'medium': Priority.MEDIUM,
      'high': Priority.HIGH,
    };
    
    const normalizedPriority = priority ? priorityMap[priority.toLowerCase()] || Priority.MEDIUM : Priority.MEDIUM;
    
    // Obter o maior order atual do projeto
    const maxOrderTask = await prisma.task.findFirst({
      where: { projectId },
      orderBy: { order: 'desc' },
      select: { order: true },
    });
    
    const newOrder = (maxOrderTask?.order ?? -1) + 1;
    
    const task = await prisma.task.create({
      data: {
        projectId,
        title,
        description: description || '',
        priority: normalizedPriority,
        order: newOrder,
        dueDate: dueDate ? new Date(dueDate) : null,
      },
    });
    res.status(201).json(task);
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({ error: 'Failed to create task', details: error instanceof Error ? error.message : 'Unknown error' });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const { completed, title, description, priority, dueDate } = req.body;
    
    // Converter priority de lowercase para uppercase se fornecido
    const priorityMap: Record<string, Priority> = {
      'low': Priority.LOW,
      'medium': Priority.MEDIUM,
      'high': Priority.HIGH,
    };
    
    const normalizedPriority = priority ? priorityMap[priority.toLowerCase()] : undefined;
    
    const task = await prisma.task.update({
      where: { id: req.params.id },
      data: {
        ...(completed !== undefined && { completed }),
        ...(title && { title }),
        ...(description !== undefined && { description }),
        ...(normalizedPriority && { priority: normalizedPriority }),
        ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
      },
    });
    res.json(task);
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({ error: 'Failed to update task', details: error instanceof Error ? error.message : 'Unknown error' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await prisma.task.delete({
      where: { id: req.params.id },
    });
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({ error: 'Failed to delete task', details: error instanceof Error ? error.message : 'Unknown error' });
  }
});

// Endpoint para reordenar tarefas
router.post('/reorder', async (req, res) => {
  try {
    const { tasks } = req.body; // Array de { id, order }
    
    if (!Array.isArray(tasks)) {
      return res.status(400).json({ error: 'Tasks must be an array' });
    }
    
    // Atualizar ordem de todas as tarefas em uma transação
    await prisma.$transaction(
      tasks.map(({ id, order }) =>
        prisma.task.update({
          where: { id },
          data: { order },
        })
      )
    );
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error reordering tasks:', error);
    res.status(500).json({ error: 'Failed to reorder tasks', details: error instanceof Error ? error.message : 'Unknown error' });
  }
});

export default router;
