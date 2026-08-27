import { model, Schema } from 'mongoose';

const HabitShema = new Schema(
  {
    name: {
      type: String,
      require: true,
    },
    completedDates: {
      type: [Date],
    },
  },
  {
    versionKey: false,
    timestamps: true,
  },
);

export const habitModel = model('Habit', HabitShema);
