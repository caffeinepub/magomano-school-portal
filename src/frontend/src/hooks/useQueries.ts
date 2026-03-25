import { Principal } from "@icp-sdk/core/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  FeeRecord,
  GradeRecord,
  Student,
  UserProfile,
} from "../backend.d";
import { UserRole } from "../backend.d";
import { useActor } from "./useActor";

// Extended actor type to include teacher methods not yet in generated backend.ts
interface TeacherActor {
  isCallerTeacher(): Promise<boolean>;
  getAllTeachers(): Promise<Array<Principal>>;
  addTeacher(teacher: Principal): Promise<void>;
  removeTeacher(teacher: Principal): Promise<void>;
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsTeacher() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isTeacher"],
    queryFn: async () => {
      if (!actor) return false;
      return (actor as unknown as TeacherActor).isCallerTeacher();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllTeachers() {
  const { actor, isFetching } = useActor();
  return useQuery<Principal[]>({
    queryKey: ["allTeachers"],
    queryFn: async () => {
      if (!actor) return [];
      return (actor as unknown as TeacherActor).getAllTeachers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddTeacher() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (principal: string) => {
      if (!actor) throw new Error("No actor");
      return (actor as unknown as TeacherActor).addTeacher(
        Principal.fromText(principal),
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["allTeachers"] }),
  });
}

export function useRemoveTeacher() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (principal: string) => {
      if (!actor) throw new Error("No actor");
      return (actor as unknown as TeacherActor).removeTeacher(
        Principal.fromText(principal),
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["allTeachers"] }),
  });
}

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();
  const query = useQuery<UserProfile | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });
  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveProfile() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("No actor");
      await actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["currentUserProfile"] }),
  });
}

export function useMyChildren() {
  const { actor, isFetching } = useActor();
  return useQuery<Student[]>({
    queryKey: ["myChildren"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyChildren();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMyChildGrades(studentId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<GradeRecord[]>({
    queryKey: ["myChildGrades", studentId?.toString()],
    queryFn: async () => {
      if (!actor || studentId === null) return [];
      return actor.getMyChildGrades(studentId);
    },
    enabled: !!actor && !isFetching && studentId !== null,
  });
}

export function useMyChildFees(studentId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<FeeRecord[]>({
    queryKey: ["myChildFees", studentId?.toString()],
    queryFn: async () => {
      if (!actor || studentId === null) return [];
      return actor.getMyChildFees(studentId);
    },
    enabled: !!actor && !isFetching && studentId !== null,
  });
}

export function useAllStudents() {
  const { actor, isFetching } = useActor();
  return useQuery<Student[]>({
    queryKey: ["allStudents"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllStudents();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useStudentGrades(studentId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<GradeRecord[]>({
    queryKey: ["studentGrades", studentId?.toString()],
    queryFn: async () => {
      if (!actor || studentId === null) return [];
      return actor.getGradesByStudent(studentId);
    },
    enabled: !!actor && !isFetching && studentId !== null,
  });
}

export function useStudentFees(studentId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<FeeRecord[]>({
    queryKey: ["studentFees", studentId?.toString()],
    queryFn: async () => {
      if (!actor || studentId === null) return [];
      return actor.getFeesByStudent(studentId);
    },
    enabled: !!actor && !isFetching && studentId !== null,
  });
}

export function useAddStudent() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      form,
      year,
    }: { name: string; form: bigint; year: bigint }) => {
      if (!actor) throw new Error("No actor");
      return actor.addStudent(name, form, year);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["allStudents"] }),
  });
}

export function useUpdateStudent() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (student: Student) => {
      if (!actor) throw new Error("No actor");
      return actor.updateStudent(student);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["allStudents"] }),
  });
}

export function useDeleteStudent() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (studentId: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteStudent(studentId);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["allStudents"] }),
  });
}

export function useLinkParent() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      studentId,
      principal,
    }: { studentId: bigint; principal: string }) => {
      if (!actor) throw new Error("No actor");
      return actor.linkParent(studentId, Principal.fromText(principal));
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["allStudents"] }),
  });
}

export function useAddGrade() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (record: GradeRecord) => {
      if (!actor) throw new Error("No actor");
      return actor.addGrade(record);
    },
    onSuccess: (_d, vars) =>
      qc.invalidateQueries({
        queryKey: ["studentGrades", vars.studentId.toString()],
      }),
  });
}

export function useUpdateGrade() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      gradeId,
      record,
    }: { gradeId: bigint; record: GradeRecord }) => {
      if (!actor) throw new Error("No actor");
      return actor.updateGrade(gradeId, record);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["studentGrades"] }),
  });
}

export function useDeleteGrade() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (gradeId: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteGrade(gradeId);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["studentGrades"] }),
  });
}

export function useAddFeeRecord() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (record: FeeRecord) => {
      if (!actor) throw new Error("No actor");
      return actor.addFeeRecord(record);
    },
    onSuccess: (_d, vars) =>
      qc.invalidateQueries({
        queryKey: ["studentFees", vars.studentId.toString()],
      }),
  });
}

export function useUpdateFeeRecord() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      feeId,
      record,
    }: { feeId: bigint; record: FeeRecord }) => {
      if (!actor) throw new Error("No actor");
      return actor.updateFeeRecord(feeId, record);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["studentFees"] }),
  });
}

export function useRecordPayment() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      feeId,
      amount,
    }: { feeId: bigint; amount: bigint }) => {
      if (!actor) throw new Error("No actor");
      return actor.recordPayment(feeId, amount);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["studentFees"] }),
  });
}

export function useAssignRole() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      principal,
      role,
    }: { principal: string; role: UserRole }) => {
      if (!actor) throw new Error("No actor");
      return actor.assignCallerUserRole(Principal.fromText(principal), role);
    },
  });
}

export function useClaimAdmin() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (token: string) => {
      if (!actor) throw new Error("No actor");
      return (actor as any).claimAdmin(token);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["isAdmin"] });
    },
  });
}

export { UserRole };
