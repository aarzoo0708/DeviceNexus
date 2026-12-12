const styleProxy = new Proxy(
  {},
  {
    get: (_target, prop) => (typeof prop === "symbol" ? undefined : String(prop)),
  }
);

export default styleProxy;