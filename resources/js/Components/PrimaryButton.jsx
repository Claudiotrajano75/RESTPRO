export default function PrimaryButton({
    className = '',
    disabled,
    children,
    ...props
}) {
    return (
        <button
            {...props}
            className={
                `inline-flex items-center rounded-xl border border-transparent bg-cobalt-600 px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-white transition-all duration-200 ease-in-out hover:bg-cobalt-700 hover:shadow-lg focus:bg-cobalt-700 focus:outline-none focus:ring-2 focus:ring-cobalt-500 focus:ring-offset-2 active:bg-cobalt-800 ${
                    disabled && 'opacity-25'
                } ` + className
            }
            disabled={disabled}
        >
            {children}
        </button>
    );
}
