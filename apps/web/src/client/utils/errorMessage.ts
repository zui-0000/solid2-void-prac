// Errored の境界が受け取ったもの（Error とは限らない）を、画面に出す文にする
export const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error);
