import { Request, Response, NextFunction, RequestHandler } from 'express';

/**
 * Wrapper pour éliminer les try/catch répétitifs dans les controllers.
 * Toute erreur throwée est transmise au error handler global.
 *
 * Usage :
 *   router.get('/users', asyncHandler(usersController.getAll))
 */
export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
): RequestHandler => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
