import axios, { isAxiosError } from 'axios';
import type { Request, Response } from 'express';
import type { SignOptions } from 'jsonwebtoken';
import jwt from 'jsonwebtoken';

export class AuthController {
  auth = async (request: Request, response: Response) => {
    const clientId = process.env.GITHUB_CLIENT_ID;

    const redirectUrl = `https://github.com/login/oauth/authorize?client_id=${clientId}`;

    response.redirect(redirectUrl);
  };

  authCallback = async (request: Request, response: Response) => {
    try {
      const { code } = request.query;
      const {
        GITHUB_CLIENT_ID: clientId,
        GITHUB_CLIENT_SECRET: clientSecret,
        JWT_SECRET: secret,
        JWT_EXPIRES_IN: expiresIn,
      } = process.env;

      if (!secret) {
        return response.status(500).json({ message: 'JWT_SECRET não configurado' });
      }
      const accesTokenResult = await axios.post(
        'https://github.com/login/oauth/access_token',
        {
          client_id: clientId,
          client_secret: clientSecret,
          code: code,
        },
        {
          headers: {
            Accept: 'application/json',
          },
        },
      );

      console.log('Token response:', accesTokenResult.data);

      const userDataResult = await axios.get('https://api.github.com/user', {
        headers: {
          Authorization: `Bearer ${accesTokenResult.data.access_token}`,
        },
      });

      const { node_id, avatar_url, name } = userDataResult.data;

      const signOptions: SignOptions = {
        expiresIn: expiresIn as Exclude<SignOptions['expiresIn'], undefined>,
      };

      const token = jwt.sign({ node_id }, secret, signOptions);

      return response.status(200).json({ node_id, avatar_url, name, token });
    } catch (err) {

      
      if (isAxiosError(err)) {
        return response.status(400).json(err?.response?.data);
      }
      return response.status(500).json({ message: 'something went wrong' });
    }
  };
}
