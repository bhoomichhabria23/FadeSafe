export function FormField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  onBlur,
  error,
  placeholder,
  autoComplete,
  icon: Icon,
}) {
  const errorId = `${id}-error`

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-semibold text-[#26352F]"
      >
        {label}
      </label>
      <div className="relative">
        {Icon ? (
          <Icon
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#728078]"
          />
        ) : null}
        <input
          id={id}
          name={id}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`h-12 w-full rounded-xl border bg-white px-4 text-sm text-[#26352F] transition placeholder:text-[#97A39D] focus:border-[#16866A] focus:ring-4 focus:ring-[#DDF3E9] ${
            Icon ? 'pl-12' : ''
          } ${
            error
              ? 'border-[#C95D57] focus:border-[#C95D57] focus:ring-[#FCE9E7]'
              : 'border-[#D8E1DC]'
          }`}
        />
      </div>
      {error ? (
        <p id={errorId} role="alert" className="mt-2 text-sm text-[#A33E38]">
          {error}
        </p>
      ) : null}
    </div>
  )
}
