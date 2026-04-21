import DashboardLayout from '@/Layouts/DashboardLayout';
import { Head } from '@inertiajs/react';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';

export default function Edit({ auth, mustVerifyEmail, status }) {
    return (
        <DashboardLayout
            user={auth.user}
            header={
                <h2 className="text-2xl font-bold leading-tight text-cobalt-800">
                    Perfil
                </h2>
            }
        >
            <Head title="Profile" />

            <div className="py-12 bg-[#F8F9FA] min-h-[calc(100vh-65px)]">
                <div className="mx-auto max-w-4xl space-y-8 sm:px-6 lg:px-8">
                    <div className="bg-white/80 backdrop-blur-sm p-4 shadow-xl shadow-gray-200/40 sm:rounded-2xl sm:p-8 border border-gray-100">
                        <UpdateProfileInformationForm
                            mustVerifyEmail={mustVerifyEmail}
                            status={status}
                            className="max-w-xl"
                        />
                    </div>

                    <div className="bg-white/80 backdrop-blur-sm p-4 shadow-xl shadow-gray-200/40 sm:rounded-2xl sm:p-8 border border-gray-100">
                        <UpdatePasswordForm className="max-w-xl" />
                    </div>

                    <div className="bg-white/80 backdrop-blur-sm p-4 shadow-xl shadow-red-100/50 sm:rounded-2xl sm:p-8 border border-red-50">
                        <DeleteUserForm className="max-w-xl" />
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
