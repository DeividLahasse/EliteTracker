import dayjs from 'dayjs';
import type { Request, Response } from 'express';
import type { Aggregate } from 'mongoose';
import mongoose from 'mongoose';
import * as z from 'zod';
import { habitModel } from '../model/habit.model.js';
import { biuldValidationErrorMassage } from '../utils/build-validation-error-message.utils.js';
export class HabitsController {
  store = async (request: Request, response: Response): Promise<Response> => {
    const schema = z.object({
      name: z.string(),
    });

    const habit = schema.safeParse(request.body);

    if (!habit.success) {
      const errors = biuldValidationErrorMassage(habit.error.issues);

      return response.status(422).json({ message: errors });
    }

    const findHabit = await habitModel.findOne({
      name: habit.data.name,
    });

    if (findHabit) {
      return response.status(400).json({ message: 'Habit already exists ' });
    }
    const newHabit = await habitModel.create({
      name: habit.data.name,
      completedDates: [],
    });

    return response.status(201).json(newHabit);
  };

  index = async (request: Request, response: Response) => {
    const habits = await habitModel
      .find()
      .sort({ name: 1 })
      .collation({ locale: 'pt', strength: 2 });

    return response.status(200).json(habits);
  };

  remove = async (request: Request, response: Response) => {
    const schema = z.object({
      id: z.string(),
    });
    const habit = schema.safeParse(request.params);

    if (!habit.success) {
      const errors = biuldValidationErrorMassage(habit.error.issues);
      return response.status(422).json({ message: errors });
    }

    const findHbati = await habitModel.findOne({
      _id: habit.data.id,
    });

    if (!findHbati) {
      return response.status(404).json({ message: 'Habit not found ⚠' });
    }
    await habitModel.deleteOne({
      _id: habit.data.id,
    });

    return response.status(204).send();
  };

  toggle = async (request: Request, response: Response) => {
    const schema = z.object({
      id: z.string(),
    });

    const validated = schema.safeParse({ ...request.params, ...request.query });

    if (!validated.success) {
      const errors = biuldValidationErrorMassage(validated.error.issues);
      return response.status(422).json({ message: errors });
    }

    const findHbati = await habitModel.findOne({
      _id: validated.data.id,
    });

    if (!findHbati) {
      return response.status(404).json({ message: 'Habit not found ⚠' });
    }

    const now = dayjs().startOf('day').toISOString();

    const isHabitCompletedOneDate = findHbati
      .toObject()
      ?.completedDates.find((item) => dayjs(String(item)).startOf('day').toISOString() === now);

    if (isHabitCompletedOneDate) {
      await habitModel.findOneAndUpdate(
        { _id: validated.data.id },
        { $pull: { completedDates: isHabitCompletedOneDate } },
        { returnDocument: 'after' },
      );

      return response.status(200).json({ message: 'not completed ⚠' });
    }

    await habitModel.findOneAndUpdate(
      { _id: validated.data.id },
      { $push: { completedDates: new Date(now) } },
      { returnDocument: 'after' },
    );

    return response.status(200).json({ message: 'completed ✅' });
  };

  metrics = async (request: Request, response: Response) => {
    const schema = z.object({
      id: z.string().refine((val) => mongoose.Types.ObjectId.isValid(val), {
        message: 'Habit not found ⚠',
      }),
      date: z.coerce.date(),
    });
    const validated = schema.safeParse({
      id: request.params.id,
      date: request.query.date,
    });

    if (!validated.success) {
      const errors = biuldValidationErrorMassage(validated.error.issues);

      return response.status(422).json({ message: errors });
    }

    const dateFrom = dayjs(validated.data.date).startOf('month').toDate();

    const dateTo = dayjs(validated.data.date).endOf('month').toDate();

    const [habitMetrics] = await habitModel
      .aggregate()
      .match({
        _id: new mongoose.Types.ObjectId(validated.data.id),
      })
      .project({
        _id: 1,
        name: 1,
        completedDates: {
          $filter: {
            input: '$completedDates',
            as: 'completedDate',
            cond: {
              $and: [
                { $gte: ['$$completedDate', dateFrom] },
                { $lte: ['$$completedDate', dateTo] },
              ],
            },
          },
        },
      });

    return response.status(200).json(habitMetrics);
  };
}
