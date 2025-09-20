// Express Request interface augmentation for authentication context
declare global {
  namespace Express {
    interface Request {
      authContext?: import('../storage').AuthContext;
      targetStudent?: any;
      sessionID?: string;
    }
  }
}

export {};