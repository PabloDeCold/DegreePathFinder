declare global {
  namespace Express {
    interface Request {
      authContext?: import('../storage').AuthContext;
      sessionID?: string;
    }
  }
}