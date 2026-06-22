const Input = ({
  label,
  name,
  type = "text",
  value,
  onChange,
  error,
  placeholder = " ",
  className = "",
  ...rest
}) => {
  return (
    <div className="relative w-full">
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`peer w-full border-0 border-b-2 bg-transparent py-3 text-sm text-gray-900 focus:outline-none focus:ring-0 ${
          error
            ? "border-red-400 focus:border-red-600"
            : "border-gray-300 focus:border-blue-600"
        } ${className}`}
        {...rest}
      />
      {label && (
        <label
          className={`absolute left-0 transition-all duration-300 ${
            error ? "text-red-500" : "text-gray-500"
          } peer-placeholder-shown:top-3 peer-placeholder-shown:text-sm peer-focus:-top-3 peer-focus:text-xs peer-focus:text-blue-600 peer-not-placeholder-shown:-top-3 peer-not-placeholder-shown:text-xs`}
        >
          {label}
        </label>
      )}
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
};

export default Input;
