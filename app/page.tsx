'use client';

import { useEffect, useState } from 'react';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    RefreshCw,
    Users,
    Edit2,
    X,
    Save,
    DeleteIcon as Cancel,
} from 'lucide-react';
import type { Student } from '@/lib/db';

export default function ShowPage() {
    const [students, setStudents] = useState<Student[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editForm, setEditForm] = useState({ name: '', email: '', age: '' });

    const fetchStudents = async () => {
        try {
            setIsLoading(true);
            setError('');

            const response = await fetch('/api/students');
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to fetch students');
            }

            setStudents(data);
        } catch (error: any) {
            setError(
                error.message || 'An error occurred while fetching students'
            );
        } finally {
            setIsLoading(false);
        }
    };

    const deleteStudent = async (id: number) => {
        if (!confirm('Are you sure you want to delete this student?')) return;

        try {
            const response = await fetch(`/api/students?id=${id}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to delete student');
            }

            setStudents(students.filter(student => student.id !== id));
        } catch (error: any) {
            setError(
                error.message || 'An error occurred while deleting student'
            );
        }
    };

    const startEdit = (student: Student) => {
        setEditingId(student.id);
        setEditForm({
            name: student.name,
            email: student.email,
            age: student.age.toString(),
        });
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditForm({ name: '', email: '', age: '' });
    };

    const saveEdit = async (id: number) => {
        try {
            const response = await fetch(`/api/students?id=${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: editForm.name,
                    email: editForm.email,
                    age: Number.parseInt(editForm.age),
                }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to update student');
            }

            const updatedStudent = await response.json();
            setStudents(
                students.map(student =>
                    student.id === id ? updatedStudent : student
                )
            );
            setEditingId(null);
            setEditForm({ name: '', email: '', age: '' });
        } catch (error: any) {
            setError(
                error.message || 'An error occurred while updating student'
            );
        }
    };

    useEffect(() => {
        fetchStudents();
    }, []);

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <div className="max-w-6xl mx-auto px-4 py-12">
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center space-x-3">
                    <Users className="h-8 w-8 text-blue-600" />
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            Student Records
                        </h1>
                        <p className="text-gray-600">
                            {students.length} student
                            {students.length !== 1 ? 's' : ''} registered
                        </p>
                    </div>
                </div>
                <Button
                    onClick={fetchStudents}
                    disabled={isLoading}
                    variant="outline"
                >
                    <RefreshCw
                        className={`h-4 w-4 mr-2 ${
                            isLoading ? 'animate-spin' : ''
                        }`}
                    />
                    Refresh
                </Button>
            </div>

            {error && (
                <Alert variant="destructive" className="mb-6">
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            {isLoading ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {[...Array(6)].map((_, i) => (
                        <Card key={i} className="animate-pulse">
                            <CardHeader>
                                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2">
                                    <div className="h-3 bg-gray-200 rounded"></div>
                                    <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : students.length === 0 ? (
                <Card className="text-center py-12">
                    <CardContent>
                        <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">
                            No Students Found
                        </h3>
                        <p className="text-gray-600 mb-6">
                            No student records have been added yet. Start by
                            adding your first student.
                        </p>
                        <Button asChild>
                            <a href="/input">Add First Student</a>
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {students.map(student => (
                        <Card
                            key={student.id}
                            className="hover:shadow-lg transition-shadow relative"
                        >
                            <Button
                                onClick={() => deleteStudent(student.id)}
                                variant="ghost"
                                size="sm"
                                className="absolute top-2 right-2 h-8 w-8 p-0 text-gray-400 hover:text-red-500"
                            >
                                <X className="h-4 w-4" />
                            </Button>

                            <CardHeader className="pr-12">
                                {editingId === student.id ? (
                                    <div className="space-y-2">
                                        <Input
                                            value={editForm.name}
                                            onChange={e =>
                                                setEditForm({
                                                    ...editForm,
                                                    name: e.target.value,
                                                })
                                            }
                                            placeholder="Name"
                                            className="font-semibold"
                                        />
                                        <Input
                                            value={editForm.email}
                                            onChange={e =>
                                                setEditForm({
                                                    ...editForm,
                                                    email: e.target.value,
                                                })
                                            }
                                            placeholder="Email"
                                            type="email"
                                        />
                                    </div>
                                ) : (
                                    <>
                                        <CardTitle className="text-lg font-semibold text-gray-900">
                                            {student.name}
                                        </CardTitle>
                                        <CardDescription>
                                            {student.email}
                                        </CardDescription>
                                    </>
                                )}
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium text-gray-600">
                                            Age:
                                        </span>
                                        {editingId === student.id ? (
                                            <Input
                                                value={editForm.age}
                                                onChange={e =>
                                                    setEditForm({
                                                        ...editForm,
                                                        age: e.target.value,
                                                    })
                                                }
                                                placeholder="Age"
                                                type="number"
                                                className="w-20 h-8"
                                            />
                                        ) : (
                                            <span className="text-sm text-gray-900">
                                                {student.age} years
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium text-gray-600">
                                            Added:
                                        </span>
                                        <span className="text-sm text-gray-900">
                                            {formatDate(student.created_at)}
                                        </span>
                                    </div>
                                    <div className="pt-2 border-t">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-medium text-gray-500">
                                                Student ID:
                                            </span>
                                            <span className="text-xs text-gray-700">
                                                #{student.id}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="pt-3 border-t flex gap-2">
                                        {editingId === student.id ? (
                                            <>
                                                <Button
                                                    onClick={() =>
                                                        saveEdit(student.id)
                                                    }
                                                    size="sm"
                                                    className="flex-1"
                                                >
                                                    <Save className="h-3 w-3 mr-1" />
                                                    Save
                                                </Button>
                                                <Button
                                                    onClick={cancelEdit}
                                                    variant="outline"
                                                    size="sm"
                                                    className="flex-1 bg-transparent"
                                                >
                                                    <Cancel className="h-3 w-3 mr-1" />
                                                    Cancel
                                                </Button>
                                            </>
                                        ) : (
                                            <Button
                                                onClick={() =>
                                                    startEdit(student)
                                                }
                                                variant="outline"
                                                size="sm"
                                                className="w-full"
                                            >
                                                <Edit2 className="h-3 w-3 mr-1" />
                                                Edit
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {students.length > 0 && (
                <div className="mt-8 text-center">
                    <Button asChild variant="outline">
                        <a href="/input">Add Another Student</a>
                    </Button>
                </div>
            )}
        </div>
    );
}
