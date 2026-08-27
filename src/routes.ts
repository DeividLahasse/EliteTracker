import { Router } from 'express';
import packgeJson from '../package.json' with { type: 'json' };
import { HabitsController } from './controllers/habits.controllers.js';

export const routes = Router();

const habitsController = new HabitsController();

routes.get('/', (request, response) => {
  const { name, description, version } = packgeJson;

  return response.status(200).json({ name, description, version });
});

routes.get('/habits', habitsController.index);

routes.post('/habits', habitsController.store);

routes.delete('/habits/:id', habitsController.remove);
