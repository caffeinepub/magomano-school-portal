import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Map "mo:core/Map";
import Set "mo:core/Set";
import List "mo:core/List";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Types
  type StudentId = Nat;
  type Subject = Text;
  type Year = Nat;
  type Grade = Text;
  type Score = Nat;
  type Term = Nat;
  type ExamType = Text;
  type AcademicYear = Text;
  type Currency = Text;

  // Student type and Compare function
  type Student = {
    id : StudentId;
    name : Text;
    form : Nat;
    yearOfEnrollment : Year;
    parentPrincipal : ?Principal;
  };

  module Student {
    public func compare(a : Student, b : Student) : Order.Order {
      Nat.compare(a.id, b.id);
    };
  };

  // Grade type and Compare function
  type GradeRecord = {
    studentId : StudentId;
    subject : Subject;
    grade : Grade;
    score : Score;
    term : Term;
    year : Year;
    examType : ExamType;
  };

  module GradeRecord {
    public func compare(a : GradeRecord, b : GradeRecord) : Order.Order {
      Nat.compare(a.studentId, b.studentId);
    };
  };

  // Fee type and Compare function
  type FeeRecord = {
    studentId : StudentId;
    academicYear : AcademicYear;
    totalFees : Nat;
    amountPaid : Nat;
    currency : Currency;
  };

  module FeeRecord {
    public func compare(a : FeeRecord, b : FeeRecord) : Order.Order {
      Nat.compare(a.studentId, b.studentId);
    };
  };

  // UserProfile type
  public type UserProfile = {
    name : Text;
  };

  // State
  let students = Map.empty<StudentId, Student>();
  let grades = Map.empty<Nat, GradeRecord>();
  let fees = Map.empty<Nat, FeeRecord>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  let teachers = Set.empty<Principal>();
  var nextStudentId = 1;
  var nextGradeId = 1;
  var nextFeeId = 1;

  // Admin functions (restricted to admin roles)
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Helper: check if caller is admin or teacher
  func isAdminOrTeacher(caller : Principal) : Bool {
    AccessControl.isAdmin(accessControlState, caller) or teachers.contains(caller);
  };

  // Teacher management functions
  public shared ({ caller }) func addTeacher(teacher : Principal) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can add teachers");
    };
    teachers.add(teacher);
  };

  public shared ({ caller }) func removeTeacher(teacher : Principal) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can remove teachers");
    };
    teachers.remove(teacher);
  };

  public query ({ caller }) func isCallerTeacher() : async Bool {
    teachers.contains(caller);
  };

  public query ({ caller }) func getAllTeachers() : async [Principal] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can list teachers");
    };
    teachers.toArray();
  };

  // UserProfile functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Student management functions
  public shared ({ caller }) func addStudent(name : Text, form : Nat, yearOfEnrollment : Year) : async StudentId {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can add students");
    };
    let id = nextStudentId;
    students.add(
      id,
      {
        id;
        name;
        form;
        yearOfEnrollment;
        parentPrincipal = null;
      },
    );
    nextStudentId += 1;
    id;
  };

  public shared ({ caller }) func updateStudent(student : Student) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can update students");
    };
    ignore getStudentInternal(student.id);
    students.add(student.id, student);
  };

  public shared ({ caller }) func deleteStudent(studentId : StudentId) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can delete students");
    };
    ignore getStudentInternal(studentId);
    students.remove(studentId);
  };

  public shared ({ caller }) func linkParent(studentId : StudentId, parent : Principal) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can link parents");
    };
    let student = getStudentInternal(studentId);
    students.add(
      studentId,
      {
        student with
        parentPrincipal = ?parent;
      },
    );
  };

  // Grade management functions (admin or teacher)
  public shared ({ caller }) func addGrade(record : GradeRecord) : async Nat {
    if (not isAdminOrTeacher(caller)) {
      Runtime.trap("Unauthorized: Only admins or teachers can add grades");
    };
    let id = nextGradeId;
    grades.add(id, record);
    nextGradeId += 1;
    id;
  };

  public shared ({ caller }) func updateGrade(gradeId : Nat, record : GradeRecord) : async () {
    if (not isAdminOrTeacher(caller)) {
      Runtime.trap("Unauthorized: Only admins or teachers can update grades");
    };
    ignore getGradeInternal(gradeId);
    grades.add(gradeId, record);
  };

  public shared ({ caller }) func deleteGrade(gradeId : Nat) : async () {
    if (not isAdminOrTeacher(caller)) {
      Runtime.trap("Unauthorized: Only admins or teachers can delete grades");
    };
    ignore getGradeInternal(gradeId);
    grades.remove(gradeId);
  };

  // Fee management functions
  public shared ({ caller }) func addFeeRecord(record : FeeRecord) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can add fee records");
    };
    let id = nextFeeId;
    let feeRecord = {
      record with
      currency = if (record.currency == "") { "KES" } else { record.currency };
    };
    fees.add(id, feeRecord);
    nextFeeId += 1;
    id;
  };

  public shared ({ caller }) func updateFeeRecord(feeId : Nat, record : FeeRecord) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can update fee records");
    };
    ignore getFeeInternal(feeId);
    fees.add(feeId, record);
  };

  public shared ({ caller }) func recordPayment(feeId : Nat, amount : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can record payments");
    };
    let record = getFeeInternal(feeId);
    fees.add(
      feeId,
      {
        record with
        amountPaid = record.amountPaid + amount;
      },
    );
  };

  // Query functions with proper authorization
  public query ({ caller }) func getStudent(studentId : StudentId) : async Student {
    let student = getStudentInternal(studentId);
    // Admin/teacher can view any student, parent can only view their linked child
    if (not isAdminOrTeacher(caller)) {
      switch (student.parentPrincipal) {
        case (?parent) {
          if (parent != caller) {
            Runtime.trap("Unauthorized: Can only view your own children");
          };
        };
        case (null) {
          Runtime.trap("Unauthorized: Only admins can view students without linked parents");
        };
      };
    };
    student;
  };

  public query ({ caller }) func getAllStudents() : async [Student] {
    if (not isAdminOrTeacher(caller)) {
      Runtime.trap("Unauthorized: Only admins or teachers can list all students");
    };
    students.values().toArray().sort();
  };

  public query ({ caller }) func getGradesByStudent(studentId : StudentId) : async [GradeRecord] {
    let student = getStudentInternal(studentId);
    // Admin/teacher can view any student's grades, parent can only view their linked child's grades
    if (not isAdminOrTeacher(caller)) {
      switch (student.parentPrincipal) {
        case (?parent) {
          if (parent != caller) {
            Runtime.trap("Unauthorized: Can only view grades for your own children");
          };
        };
        case (null) {
          Runtime.trap("Unauthorized: Only admins can view grades for students without linked parents");
        };
      };
    };
    let gradeList = List.empty<GradeRecord>();
    for (grade in grades.values()) {
      if (grade.studentId == studentId) { gradeList.add(grade) };
    };
    gradeList.toArray().sort();
  };

  public query ({ caller }) func getFeesByStudent(studentId : StudentId) : async [FeeRecord] {
    let student = getStudentInternal(studentId);
    // Admin can view any student's fees, parent can only view their linked child's fees
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      switch (student.parentPrincipal) {
        case (?parent) {
          if (parent != caller) {
            Runtime.trap("Unauthorized: Can only view fees for your own children");
          };
        };
        case (null) {
          Runtime.trap("Unauthorized: Only admins can view fees for students without linked parents");
        };
      };
    };
    let feeList = List.empty<FeeRecord>();
    for (fee in fees.values()) {
      if (fee.studentId == studentId) { feeList.add(fee) };
    };
    feeList.toArray().sort();
  };

  // Parent-specific query functions
  public query ({ caller }) func getMyChildren() : async [Student] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only parents can view their children");
    };
    students.values().toArray().filter(
      func(s) {
        switch (s.parentPrincipal) {
          case (?parent) { parent == caller };
          case (null) { false };
        };
      }
    );
  };

  public query ({ caller }) func getMyChildGrades(studentId : StudentId) : async [GradeRecord] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only parents can view their children's grades");
    };
    let student = getStudentInternal(studentId);
    switch (student.parentPrincipal) {
      case (?parent) {
        if (parent != caller) {
          Runtime.trap("Unauthorized: Not your child");
        };
      };
      case (null) { Runtime.trap("Student has no linked parent") };
    };
    let gradeList = List.empty<GradeRecord>();
    for (grade in grades.values()) {
      if (grade.studentId == studentId) { gradeList.add(grade) };
    };
    gradeList.toArray().sort();
  };

  public query ({ caller }) func getMyChildFees(studentId : StudentId) : async [FeeRecord] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only parents can view their children's fees");
    };
    let student = getStudentInternal(studentId);
    switch (student.parentPrincipal) {
      case (?parent) {
        if (parent != caller) {
          Runtime.trap("Unauthorized: Not your child");
        };
      };
      case (null) { Runtime.trap("Student has no linked parent") };
    };
    let feeList = List.empty<FeeRecord>();
    for (fee in fees.values()) {
      if (fee.studentId == studentId) { feeList.add(fee) };
    };
    feeList.toArray().sort();
  };

  // Helper functions
  func getStudentInternal(studentId : StudentId) : Student {
    switch (students.get(studentId)) {
      case (?student) { student };
      case (null) { Runtime.trap("Student not found") };
    };
  };

  func getGradeInternal(gradeId : Nat) : GradeRecord {
    switch (grades.get(gradeId)) {
      case (?grade) { grade };
      case (null) { Runtime.trap("Grade record not found") };
    };
  };

  func getFeeInternal(feeId : Nat) : FeeRecord {
    switch (fees.get(feeId)) {
      case (?fee) { fee };
      case (null) { Runtime.trap("Fee record not found") };
    };
  };
};
