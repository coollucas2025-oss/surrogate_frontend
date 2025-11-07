interface YesNoSwitchProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
}

const YesNoSwitch: React.FC<YesNoSwitchProps> = ({ value, onValueChange }) => {
  return (
    <button
    aria-label="ui-yes-no-switch"
      onClick={() => onValueChange(!value)}
      className={`relative w-14 h-8 rounded-full overflow-hidden focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors duration-200 ${
        value ? "bg-coral-red focus:ring-coral-red" : "bg-gray-200 focus:ring-gray-200"
      }`}
      type="button"
    >
      {/* Thumb */}
      <div
        className={`absolute top-1 w-6 h-6 rounded-full transition-all duration-200 ease-in-out ${
          value ? "right-1 bg-white" : "left-1 bg-white"
        }`}
      />
    </button>
  );
};

export default YesNoSwitch;
