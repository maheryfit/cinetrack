import { Request, Response, NextFunction } from 'express';
import { AnyZodObject } from 'zod';

export const validate = (schema: AnyZodObject) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // On valide le body, les query params et les params d'URL si définis dans le schéma
      const validated = await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      // On peut optionnellement réassigner les valeurs castées (ex: nombres convertis par Zod)
      req.body = validated.body;
      next();
    } catch (error) {
      next(error); // On passe l'erreur Zod au gestionnaire d'erreurs global
    }
  };
};