import { Toaster } from 'react-hot-toast';

const Toast = () => {
    return (
        <Toaster
            position="bottom-right"
            toastOptions={{
                duration: 5000,
                style: {
                    background: '#fff',
                    color: '#000',
                    border: '1px solid #e5e7eb',
                    padding: '12px 24px',
                    borderRadius: '10px',
                    fontSize: '14px',
                    fontWeight: '500',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                    z: 99999,
                },
                success: {
                    iconTheme: {
                        primary: '#00c800ff',
                        secondary: '#fff',
                    },
                },
                error: {
                    iconTheme: {
                        primary: '#ef4444',
                        secondary: '#fff',
                    },
                },
            }}
        />
    );
};

export default Toast;
