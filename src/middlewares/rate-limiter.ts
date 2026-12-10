import type { Request, Response, NextFunction } from 'express';
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 10;

interface RateLimitInfo {
  count: number;
  lastRequestTime: number;
}
    
const rateLimitStore: Record<string, RateLimitInfo> = {};

export const rateLimiter = (req: Request, res: Response, next: NextFunction) => {
  const ip = req.ip;
  const currentTime = Date.now();

  if (!rateLimitStore[ip!]) {
    rateLimitStore[ip!] = { count: 1, lastRequestTime: currentTime };
  } else {
    const timeDifference = currentTime - rateLimitStore[ip!]!.lastRequestTime;

    if (timeDifference < RATE_LIMIT_WINDOW) {
      rateLimitStore[ip!]!.count += 1;
    } else {
      rateLimitStore[ip!] = { count: 1, lastRequestTime: currentTime };
    }
  }

  if (rateLimitStore[ip!]!.count > RATE_LIMIT_MAX_REQUESTS) {
    return res.status(429).json({ message: 'Too many requests. Please try again later.' });
  }

  next();
};