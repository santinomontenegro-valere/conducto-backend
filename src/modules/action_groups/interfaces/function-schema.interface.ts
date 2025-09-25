export interface FunctionSchema {
  openapi: '3.0.0';
  info: {
    title: string;
    version: string;
  };
  paths: {
    [key: string]: {
      post: {
        summary: string;
        description: string;
        operationId: string;
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object';
                properties: {
                  [key: string]: {
                    type: string;
                    description: string;
                  };
                };
                required: string[];
              };
            };
          };
        };
        responses: {
          [key: string]: {
            description: string;
          };
        };
      };
    };
  };
}
