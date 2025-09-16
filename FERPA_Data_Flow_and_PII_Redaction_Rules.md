# FERPA Data Flow & PII Redaction Rules
## Universal Degree Audit System - Student Privacy Protection

### Overview

This document outlines the comprehensive data flow architecture and PII (Personally Identifiable Information) redaction rules implemented in the Universal Degree Audit System to ensure **NO STUDENT PII EVER LEAVES THE APPLICATION** when interacting with external AI services like Perplexity.

## 🔒 **CORE PRINCIPLE: ZERO PII DISCLOSURE**

**The Universal Degree Audit System guarantees that no student personally identifiable information is transmitted to external AI services. All student data processing occurs within the secured application boundary with comprehensive audit trails.**

---

## 📊 **Data Flow Architecture**

### 1. **Student Data Ingestion**
```
Student Record Input → FERPA Authentication → Data Validation → Encrypted Storage
                                                    ↓
                             Comprehensive Audit Logging (who, what, when, where)
```

**Security Measures:**
- JWT authentication with tenant isolation
- Role-based access controls (student, advisor, registrar, admin)
- AES-256-GCM encryption for sensitive data at rest
- Immutable audit trails with cryptographic checksums

### 2. **AI Service Request Flow**
```
AI Service Request → Consent Verification → Data Minimization → PII Redaction → External API
        ↓                    ↓                      ↓                ↓              ↓
   User Context     Student Consent         Filter Data      Remove PII    Academic Context Only
```

**Step-by-Step Process:**
1. **Authentication Check**: Verify user authorization and tenant access
2. **Consent Verification**: Confirm student has explicitly consented to AI processing
3. **Data Type Filtering**: Only include data types covered by student consent
4. **PII Redaction**: Remove all personally identifiable information
5. **Academic Context Creation**: Generate anonymous academic context for AI analysis
6. **Audit Logging**: Record all processing activities with full audit trail

### 3. **AI Response Processing**
```
AI Response → Content Validation → Response Assembly → Student Delivery → Audit Logging
                     ↓                    ↓                 ↓               ↓
              Security Screening    Add Citations    Format Results    Record Access
```

---

## 🛡️ **PII Redaction Rules**

### **Three-Tier Redaction System**

#### **BASIC REDACTION** (Level 1)
- **Social Security Numbers**: `XXX-XX-XXXX` → `[SSN-REDACTED]`
- **Credit Card Numbers**: `XXXX-XXXX-XXXX-XXXX` → `[CARD-REDACTED]`

#### **STANDARD REDACTION** (Level 2) - **DEFAULT FOR AI SERVICES**
- **Email Addresses**: `student@university.edu` → `[EMAIL-REDACTED]`
- **Phone Numbers**: `(555) 123-4567` → `[PHONE-REDACTED]`
- **Street Addresses**: `123 Main Street` → `[ADDRESS-REDACTED]`
- **Student IDs**: `CS123456789` → `[STUDENT-ID-REDACTED]`

#### **STRICT REDACTION** (Level 3)
- **Names**: `John Smith` → `[NAME-REDACTED]`
- **Dates of Birth**: `01/15/1995` → `[DOB-REDACTED]`
- **Account Numbers**: `987654321` → `[ACCOUNT-REDACTED]`

### **Redaction Implementation**

```typescript
// Example: Course Recommendation Request Redaction
Original Data: {
  studentId: "CS123456789",
  studentName: "Jane Doe",
  email: "jane.doe@university.edu",
  major: "Computer Science",
  completedCourses: ["CS101", "MATH200"],
  gpa: 3.75
}

After PII Redaction: {
  major: "Computer Science",
  completedCourses: ["CS101", "MATH200"],
  academicLevel: "junior",
  careerGoals: "software development"
}
```

---

## 🔐 **Consent Management Framework**

### **Required Consent Types**
1. **AI Processing Consent**: Explicit permission for academic guidance AI services
2. **Data Type Authorization**: Specific approval for transcript, grades, or progress data
3. **Service Authorization**: Permission for specific AI services (Perplexity, Gemini)
4. **Processing Limitations**: Student-defined restrictions on data use

### **Consent Verification Process**
```typescript
// Before ANY AI processing:
1. Check active consent for student
2. Verify consent covers requested data types
3. Confirm consent authorizes specific AI service
4. Check consent hasn't expired
5. Log consent verification in audit trail
```

### **Student Rights**
- **Granular Control**: Students choose which data types can be processed
- **Service Selection**: Students can authorize/deny specific AI services
- **Instant Withdrawal**: Consent can be revoked immediately
- **Full Transparency**: Complete history of all consent decisions

---

## 🤖 **AI Service Interaction Safeguards**

### **Perplexity AI Service Protection**
```typescript
// Data sent to Perplexity (example):
{
  "systemPrompt": "You are an academic advisor...",
  "userPrompt": "Recommend courses for a Computer Science student who has completed CS101, MATH200 and wants to specialize in AI/ML",
  // NO student names, IDs, emails, or personal information
}
```

### **What NEVER Leaves the Application:**
- ❌ Student names or nicknames
- ❌ Student ID numbers
- ❌ Email addresses
- ❌ Phone numbers or addresses
- ❌ Social security numbers
- ❌ Dates of birth
- ❌ Any personally identifiable information

### **What CAN Be Sent (Post-Redaction):**
- ✅ Academic major/program
- ✅ Completed course codes (e.g., "CS101", "MATH200")
- ✅ Academic level (freshman, sophomore, etc.)
- ✅ Career interests (anonymized)
- ✅ General academic requirements

---

## 📋 **Audit Trail Requirements**

### **Comprehensive Logging for Every AI Interaction**
```typescript
// Audit Log Entry Example:
{
  tenantId: "university-123",
  studentId: "[HASHED]", // Never stored in plain text in logs
  userId: "advisor-456",
  aiService: "perplexity",
  processingPurpose: "course_recommendations",
  dataTypes: ["academic_progress"],
  consentVerified: true,
  piiRedacted: true,
  inputDataSize: 247, // bytes
  outputDataSize: 1024, // bytes
  processingDuration: 1847, // milliseconds
  timestamp: "2025-09-16T17:30:15.123Z",
  ipAddress: "192.168.1.100",
  success: true
}
```

### **Audit Requirements**
1. **Every AI Service Call**: Complete request/response logging
2. **Consent Verification**: Record of permission checks
3. **PII Redaction**: Confirmation of data sanitization
4. **Data Minimization**: Record of data filtering process
5. **Error Handling**: Security incidents and access denials

---

## 🛡️ **Data Security Implementation**

### **Encryption Standards**
- **At-Rest**: AES-256-GCM encryption for all student records
- **In-Transit**: HTTPS/TLS 1.3 for all API communications
- **Key Management**: Environment-based encryption keys with rotation support

### **Access Controls**
- **Authentication**: Signed JWT tokens with refresh rotation
- **Authorization**: Role-based access with principle of least privilege
- **Tenant Isolation**: Complete data separation between institutions
- **Session Security**: Secure session management with timeout controls

### **File Upload Security**
- **Type Validation**: Strict file type checking with magic number verification
- **Size Limits**: Configurable upload size restrictions
- **Content Scanning**: Basic malware detection and content validation
- **Secure Cleanup**: Multi-pass file deletion with verification

---

## 📊 **Compliance Monitoring**

### **Real-Time Monitoring**
- **Consent Status**: Continuous verification of student permissions
- **Data Flow Tracking**: Monitor all data movements and transformations
- **PII Detection**: Automated scanning for personally identifiable information
- **Access Pattern Analysis**: Unusual access detection and alerting

### **Compliance Reports**
- **FERPA Audit Reports**: Complete access history for educational records
- **AI Processing Reports**: Summary of all external service interactions
- **Consent Management Reports**: Student consent status and history
- **Security Incident Reports**: Privacy breaches and compliance violations

---

## 🚨 **Emergency Procedures**

### **Data Breach Response**
1. **Immediate Containment**: Stop all AI service processing
2. **Impact Assessment**: Determine scope of potential PII exposure
3. **Student Notification**: Inform affected students within 24 hours
4. **Regulatory Reporting**: FERPA compliance officer notification
5. **System Hardening**: Implement additional security measures

### **Consent Withdrawal Impact**
1. **Immediate Cessation**: Stop all AI processing for withdrawn consent
2. **Data Purging**: Remove student data from AI service queues
3. **Historical Data**: Mark previous AI interactions as consent-withdrawn
4. **Alternative Services**: Provide non-AI academic guidance options

---

## ✅ **Implementation Verification**

### **Pre-Production Checklist**
- [ ] All AI service endpoints implement consent verification
- [ ] PII redaction tested with comprehensive test cases
- [ ] Audit logging verified for all data processing activities
- [ ] Student consent management interfaces functional
- [ ] Emergency procedures tested and documented
- [ ] Compliance monitoring dashboards operational

### **Ongoing Verification**
- **Monthly Audits**: Review AI service interaction logs
- **Quarterly Testing**: PII redaction effectiveness testing
- **Annual Reviews**: Comprehensive FERPA compliance assessment
- **Continuous Monitoring**: Real-time privacy protection verification

---

## 📞 **Contact Information**

**FERPA Compliance Officer**: ferpa-compliance@university.edu
**System Administrator**: system-admin@degreetracker.edu
**Privacy Officer**: privacy@degreetracker.edu

---

**Document Version**: 1.0  
**Last Updated**: September 16, 2025  
**Next Review**: March 16, 2026  
**Approval**: FERPA Compliance Office

---

*This document ensures the Universal Degree Audit System maintains the highest standards of student privacy protection while providing valuable AI-powered academic guidance services. No student personally identifiable information ever leaves the secured application environment.*