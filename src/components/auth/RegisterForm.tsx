type Props = {
  onFocus: () => void;
};

const RegisterForm = ({ onFocus }: Props) => {
  return (
    <div className="flex items-center justify-center flex-col">
      <h1 className="flex items-center text-4xl p-2">Create an account</h1>

      <div className="flex space-y-4 border-gray-200 outline-white/80 flex-col max-w-lg h-fit">
        <input
          type="text"
          placeholder="Please Name"
          onFocus={onFocus}
          className="px-8 py-3 bg-white/5 outline-none rounded-2xl hover:focus:border-white/5"
        />

        <input
          type="email"
          placeholder="Please Email"
          onFocus={onFocus}
          className="px-8 py-3 bg-white/5 outline-none rounded-2xl hover:focus:border-white/5"
        />

        <input
          type="password"
          placeholder="Please Password"
          onFocus={onFocus}
          className="px-8 py-3 bg-white/5 outline-none rounded-2xl hover:focus:border-white/5"
        />
      </div>

      <div>{/* Later: Register button, Google button, etc */}</div>
    </div>
  );
};

export default RegisterForm;
