export function createQueryMock<T>(result: T) {
  const query: any = {};

  const promise = Promise.resolve(result);

  query.exec = jest.fn().mockResolvedValue(result);
  query.lean = jest.fn().mockReturnValue(query);
  query.populate = jest.fn().mockReturnValue(query);
  query.select = jest.fn().mockReturnValue(query);
  query.sort = jest.fn().mockReturnValue(query);
  query.skip = jest.fn().mockReturnValue(query);
  query.limit = jest.fn().mockReturnValue(query);
  query.where = jest.fn().mockReturnValue(query);
  query.setOptions = jest.fn().mockReturnValue(query);
  query.then = promise.then.bind(promise);
  query.catch = promise.catch.bind(promise);
  query.finally = promise.finally.bind(promise);

  return query;
}