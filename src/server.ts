import 'dotenv/config';
import express from 'express';
import { setupMongo } from './database/index.js';
import { routes } from './routes.js';

const app = express();
app.set('json spaces', 2);

setupMongo()
  .then(() => {
    app.use(express.json());

    app.use(routes);

    app.listen(4000, () => {
      console.log('App is running at port 4000🚀');
    });
  })
  .catch((err) => {
    console.error(err.message);
  });
