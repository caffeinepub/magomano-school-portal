import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Year = bigint;
export type Currency = string;
export type Score = bigint;
export interface GradeRecord {
    studentId: StudentId;
    subject: Subject;
    term: Term;
    year: Year;
    score: Score;
    grade: Grade;
    examType: ExamType;
}
export type StudentId = bigint;
export type Grade = string;
export interface FeeRecord {
    studentId: StudentId;
    totalFees: bigint;
    amountPaid: bigint;
    academicYear: AcademicYear;
    currency: Currency;
}
export type AcademicYear = string;
export type Term = bigint;
export type ExamType = string;
export type Subject = string;
export interface UserProfile {
    name: string;
}
export interface Student {
    id: StudentId;
    yearOfEnrollment: Year;
    parentPrincipal?: Principal;
    form: bigint;
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addFeeRecord(record: FeeRecord): Promise<bigint>;
    addGrade(record: GradeRecord): Promise<bigint>;
    addStudent(name: string, form: bigint, yearOfEnrollment: Year): Promise<StudentId>;
    addTeacher(teacher: Principal): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteGrade(gradeId: bigint): Promise<void>;
    deleteStudent(studentId: StudentId): Promise<void>;
    getAllStudents(): Promise<Array<Student>>;
    getAllTeachers(): Promise<Array<Principal>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getFeesByStudent(studentId: StudentId): Promise<Array<FeeRecord>>;
    getGradesByStudent(studentId: StudentId): Promise<Array<GradeRecord>>;
    getMyChildFees(studentId: StudentId): Promise<Array<FeeRecord>>;
    getMyChildGrades(studentId: StudentId): Promise<Array<GradeRecord>>;
    getMyChildren(): Promise<Array<Student>>;
    getStudent(studentId: StudentId): Promise<Student>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    isCallerTeacher(): Promise<boolean>;
    linkParent(studentId: StudentId, parent: Principal): Promise<void>;
    recordPayment(feeId: bigint, amount: bigint): Promise<void>;
    removeTeacher(teacher: Principal): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateFeeRecord(feeId: bigint, record: FeeRecord): Promise<void>;
    updateGrade(gradeId: bigint, record: GradeRecord): Promise<void>;
    updateStudent(student: Student): Promise<void>;
}
