import puppeteer from 'puppeteer';
import type { Complete104RForm } from '@shared/schema';

export class Form104RPDFGenerator {
  private static generateHTMLTemplate(form: Complete104RForm): string {
    const currentDate = new Date().toLocaleDateString();
    
    // Helper function to get term display
    const getTermDisplay = (termName: string, termYear: number) => {
      return `${termName} ${termYear}`;
    };

    // Helper function to format credit hours
    const formatCredits = (credits: number) => {
      return credits === 0 ? '' : credits.toString();
    };

    // Generate term rows (6 courses per term, 12 terms max)
    const generateTermRows = () => {
      let termsHtml = '';
      const maxTerms = 12;
      const coursesPerTerm = 6;
      
      for (let termIndex = 0; termIndex < maxTerms; termIndex++) {
        const term = form.terms[termIndex];
        const termName = term ? getTermDisplay(term.termName, term.termYear) : '';
        const currentGpa = term?.currentGpa || '';
        const cumulativeGpa = term?.cumulativeGpa || '';
        
        // Term header row
        termsHtml += `
          <tr class="term-header">
            <td class="term-name">${termName}</td>
            <td class="gpa-cell">Current GPA: ${currentGpa}</td>
            <td class="gpa-cell" colspan="2">Cumulative GPA: ${cumulativeGpa}</td>
            <td class="initials-cell">Student Initials: ${term?.studentInitials || ''}</td>
            <td class="date-cell">Counseling Date: ${term?.counselingDate || ''}</td>
          </tr>
        `;
        
        // Course rows for this term
        for (let courseIndex = 0; courseIndex < coursesPerTerm; courseIndex++) {
          const course = term?.courses[courseIndex];
          const courseNumber = course?.courseNumber || '';
          const courseTitle = course?.courseTitle || '';
          const creditHours = course ? formatCredits(course.creditHours) : '';
          const isDistanceLearning = course?.isDistanceLearning ? 'DL' : '';
          const achievedGrade = course?.achievedGrade || '';
          
          termsHtml += `
            <tr class="course-row">
              <td class="course-number">${courseNumber}</td>
              <td class="course-title">${courseTitle}</td>
              <td class="credit-hours">${creditHours}</td>
              <td class="distance-learning">${isDistanceLearning}</td>
              <td class="achieved-grade">${achievedGrade}</td>
              <td class="blank-cell"></td>
            </tr>
          `;
        }
      }
      
      return termsHtml;
    };

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>USACC Form 104-R - ${form.studentName}</title>
  <style>
    @page {
      size: 8.5in 11in;
      margin: 0.5in;
    }
    
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: Arial, sans-serif;
      font-size: 10pt;
      line-height: 1.2;
      color: #000;
    }
    
    .form-header {
      text-align: center;
      margin-bottom: 20px;
      border-bottom: 2px solid #000;
      padding-bottom: 10px;
    }
    
    .form-title {
      font-size: 14pt;
      font-weight: bold;
      margin-bottom: 5px;
    }
    
    .form-subtitle {
      font-size: 12pt;
      margin-bottom: 5px;
    }
    
    .form-number {
      font-size: 11pt;
      font-weight: bold;
    }
    
    .student-info {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-bottom: 15px;
    }
    
    .info-section {
      border: 1px solid #000;
      padding: 8px;
    }
    
    .info-row {
      display: flex;
      margin-bottom: 5px;
    }
    
    .info-label {
      font-weight: bold;
      min-width: 120px;
    }
    
    .info-value {
      border-bottom: 1px solid #000;
      flex: 1;
      padding-left: 5px;
    }
    
    .credit-summary {
      margin: 15px 0;
      border: 2px solid #000;
      padding: 10px;
    }
    
    .credit-row {
      display: flex;
      margin-bottom: 8px;
    }
    
    .credit-label {
      font-weight: bold;
      width: 300px;
    }
    
    .credit-value {
      border-bottom: 1px solid #000;
      width: 80px;
      text-align: center;
      margin-right: 20px;
    }
    
    .course-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 20px;
    }
    
    .course-table th,
    .course-table td {
      border: 1px solid #000;
      padding: 4px;
      text-align: center;
      vertical-align: middle;
    }
    
    .course-table th {
      background-color: #f0f0f0;
      font-weight: bold;
      font-size: 9pt;
    }
    
    .term-header {
      background-color: #e0e0e0;
      font-weight: bold;
    }
    
    .term-name {
      text-align: left;
      font-weight: bold;
      width: 15%;
    }
    
    .gpa-cell {
      text-align: left;
      width: 20%;
    }
    
    .initials-cell {
      text-align: left;
      width: 15%;
    }
    
    .date-cell {
      text-align: left;
      width: 15%;
    }
    
    .course-number {
      width: 15%;
      text-align: left;
    }
    
    .course-title {
      width: 35%;
      text-align: left;
    }
    
    .credit-hours {
      width: 10%;
    }
    
    .distance-learning {
      width: 8%;
    }
    
    .achieved-grade {
      width: 10%;
    }
    
    .blank-cell {
      width: 22%;
    }
    
    .signatures {
      margin-top: 20px;
      page-break-inside: avoid;
    }
    
    .signature-section {
      margin-bottom: 15px;
      border: 1px solid #000;
      padding: 10px;
    }
    
    .signature-row {
      display: flex;
      margin-bottom: 8px;
    }
    
    .signature-label {
      font-weight: bold;
      width: 150px;
    }
    
    .signature-line {
      border-bottom: 1px solid #000;
      flex: 1;
      margin-right: 20px;
    }
    
    .date-line {
      border-bottom: 1px solid #000;
      width: 100px;
    }
    
    .page-break {
      page-break-before: always;
    }
    
    .disclaimer {
      font-size: 8pt;
      margin-top: 10px;
      text-align: center;
      font-style: italic;
    }
    
    .checkbox {
      display: inline-block;
      width: 12px;
      height: 12px;
      border: 1px solid #000;
      margin-right: 5px;
      text-align: center;
      line-height: 10px;
    }
    
    .checked {
      background-color: #000;
    }
  </style>
</head>
<body>
  <!-- Page 1: Header and Student Information -->
  <div class="form-header">
    <div class="form-title">DEPARTMENT OF THE ARMY</div>
    <div class="form-subtitle">U.S. ARMY CADET COMMAND</div>
    <div class="form-subtitle">PLANNED ACADEMIC WORKSHEET</div>
    <div class="form-number">USACC Form 104-R, AUG 2024</div>
  </div>
  
  <div class="student-info">
    <div class="info-section">
      <div class="info-row">
        <div class="info-label">Cadet ID:</div>
        <div class="info-value">${form.cadetId}</div>
      </div>
      <div class="info-row">
        <div class="info-label">Student Name:</div>
        <div class="info-value">${form.studentName}</div>
      </div>
      <div class="info-row">
        <div class="info-label">Academic Major:</div>
        <div class="info-value">${form.academicMajor}</div>
      </div>
      <div class="info-row">
        <div class="info-label">CIP Code:</div>
        <div class="info-value">${form.cipCode || ''}</div>
      </div>
    </div>
    
    <div class="info-section">
      <div class="info-row">
        <div class="info-label">Degree Type:</div>
        <div class="info-value">${form.degreeType}</div>
      </div>
      <div class="info-row">
        <div class="info-label">Expected Grad:</div>
        <div class="info-value">${form.expectedGraduationDate || ''}</div>
      </div>
      <div class="info-row">
        <div class="info-label">Brigade:</div>
        <div class="info-value">${form.brigade || ''}</div>
      </div>
      <div class="info-row">
        <div class="info-label">Host School:</div>
        <div class="info-value">${form.hostSchool}</div>
      </div>
    </div>
  </div>
  
  <div class="student-info">
    <div class="info-section">
      <div class="info-row">
        <div class="info-label">Academic School:</div>
        <div class="info-value">${form.academicSchool}</div>
      </div>
      <div class="info-row">
        <div class="info-label">School Type:</div>
        <div class="info-value">
          <span class="checkbox ${form.academicSchoolType === 'host' ? 'checked' : ''}">
            ${form.academicSchoolType === 'host' ? '✓' : ''}
          </span> Host
          <span class="checkbox ${form.academicSchoolType === 'extension_unit' ? 'checked' : ''}">
            ${form.academicSchoolType === 'extension_unit' ? '✓' : ''}
          </span> Extension Unit
          <span class="checkbox ${form.academicSchoolType === 'cross_town' ? 'checked' : ''}">
            ${form.academicSchoolType === 'cross_town' ? '✓' : ''}
          </span> Cross Town
        </div>
      </div>
    </div>
    
    <div class="info-section">
      <div class="info-row">
        <div class="info-label">Term System:</div>
        <div class="info-value">
          <span class="checkbox ${form.termType === 'semester' ? 'checked' : ''}">
            ${form.termType === 'semester' ? '✓' : ''}
          </span> Semester
          <span class="checkbox ${form.termType === 'quarter' ? 'checked' : ''}">
            ${form.termType === 'quarter' ? '✓' : ''}
          </span> Quarter
        </div>
      </div>
    </div>
  </div>
  
  <div class="credit-summary">
    <div class="credit-row">
      <div class="credit-label">Total credit hours required for degree:</div>
      <div class="credit-value">${form.totalRequiredCredits}</div>
      <div class="credit-label">ROTC hours (not counted toward degree):</div>
      <div class="credit-value">${form.rotcHoursNotCounted}</div>
    </div>
    <div class="credit-row">
      <div class="credit-label">Total hours for degree (including ROTC):</div>
      <div class="credit-value">${form.totalRequiredCredits + form.rotcHoursNotCounted}</div>
      <div class="credit-label">Credits completed to date:</div>
      <div class="credit-value">${form.creditsCompletedToDate}</div>
    </div>
    <div class="credit-row">
      <div class="credit-label">Transfer credits accepted:</div>
      <div class="credit-value">${form.transferCreditsAccepted}</div>
      <div class="credit-label">Remaining for degree:</div>
      <div class="credit-value">${(form.totalRequiredCredits + form.rotcHoursNotCounted) - form.creditsCompletedToDate - form.transferCreditsAccepted}</div>
    </div>
  </div>
  
  <!-- Page 2: Course Planning Table -->
  <div class="page-break">
    <table class="course-table">
      <thead>
        <tr>
          <th>Course Number</th>
          <th>Course Title</th>
          <th>Credit Hours</th>
          <th>DL</th>
          <th>Achieved Grade</th>
          <th>Notes</th>
        </tr>
      </thead>
      <tbody>
        ${generateTermRows()}
      </tbody>
    </table>
  </div>
  
  <!-- Page 3: Certifications and Signatures -->
  <div class="page-break">
    <div class="info-row" style="margin-bottom: 15px;">
      <div class="info-label">All courses listed are required for degree:</div>
      <div class="info-value">
        <span class="checkbox ${form.isAllCoursesRequired ? 'checked' : ''}">
          ${form.isAllCoursesRequired ? '✓' : ''}
        </span> Yes
        <span class="checkbox ${!form.isAllCoursesRequired ? 'checked' : ''}">
          ${!form.isAllCoursesRequired ? '✓' : ''}
        </span> No
      </div>
    </div>
    
    ${form.exceptionsNote ? `
    <div style="margin-bottom: 15px; border: 1px solid #000; padding: 8px;">
      <div style="font-weight: bold; margin-bottom: 5px;">Exceptions/Notes:</div>
      <div>${form.exceptionsNote}</div>
    </div>
    ` : ''}
    
    <div class="signatures">
      <div class="signature-section">
        <div style="font-weight: bold; margin-bottom: 10px;">STUDENT CERTIFICATION:</div>
        <div style="margin-bottom: 10px;">I certify that this planned academic worksheet accurately reflects my academic program and degree requirements.</div>
        <div class="signature-row">
          <div class="signature-label">Student Signature:</div>
          <div class="signature-line">${form.signatures?.studentSignatureName || ''}</div>
          <div class="signature-label" style="width: 50px;">Date:</div>
          <div class="date-line">${form.signatures?.studentSignatureDate || ''}</div>
        </div>
      </div>
      
      <div class="signature-section">
        <div style="font-weight: bold; margin-bottom: 10px;">ACADEMIC ADVISOR/REGISTRAR CERTIFICATION:</div>
        <div style="margin-bottom: 10px;">I certify that this planned academic worksheet is accurate and reflects the student's degree requirements.</div>
        <div class="signature-row">
          <div class="signature-label">Signature:</div>
          <div class="signature-line">${form.signatures?.registrarSignatureName || ''}</div>
          <div class="signature-label" style="width: 50px;">Date:</div>
          <div class="date-line">${form.signatures?.registrarSignatureDate || ''}</div>
        </div>
        <div class="signature-row">
          <div class="signature-label">Title:</div>
          <div class="signature-line">${form.signatures?.registrarTitle || ''}</div>
          <div class="signature-label" style="width: 50px;"></div>
          <div class="date-line"></div>
        </div>
      </div>
      
      <div class="signature-section">
        <div style="font-weight: bold; margin-bottom: 10px;">CADET STATEMENT:</div>
        <div style="margin-bottom: 10px;">I understand my academic obligations and commit to maintaining the required academic standards for ROTC participation.</div>
        <div class="signature-row">
          <div class="signature-label">Cadet Signature:</div>
          <div class="signature-line">${form.signatures?.cadetStatementSignatureName || ''}</div>
          <div class="signature-label" style="width: 50px;">Date:</div>
          <div class="date-line">${form.signatures?.cadetStatementSignatureDate || ''}</div>
        </div>
      </div>
      
      <div class="signature-section">
        <div style="font-weight: bold; margin-bottom: 10px;">PMS APPROVAL:</div>
        <div style="margin-bottom: 10px;">This planned academic worksheet is approved for the above-named cadet.</div>
        <div class="signature-row">
          <div class="signature-label">PMS Signature:</div>
          <div class="signature-line">${form.signatures?.pmsSignatureName || ''}</div>
          <div class="signature-label" style="width: 50px;">Date:</div>
          <div class="date-line">${form.signatures?.pmsSignatureDate || ''}</div>
        </div>
        <div class="signature-row">
          <div class="signature-label">University:</div>
          <div class="signature-line">${form.signatures?.universityName || ''}</div>
          <div class="signature-label" style="width: 50px;"></div>
          <div class="date-line"></div>
        </div>
      </div>
    </div>
    
    <div class="disclaimer">
      This form is generated electronically and is valid without physical signatures when digitally signed.<br>
      Form generated on: ${currentDate}
    </div>
  </div>
</body>
</html>
    `;
  }

  public static async generatePDF(form: Complete104RForm): Promise<Buffer> {
    let browser;
    
    try {
      browser = await puppeteer.launch({
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-web-security',
          '--disable-features=VizDisplayCompositor'
        ]
      });
      
      const page = await browser.newPage();
      const htmlContent = this.generateHTMLTemplate(form);
      
      await page.setContent(htmlContent, { 
        waitUntil: 'networkidle0',
        timeout: 30000
      });
      
      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '0.5in',
          right: '0.5in',
          bottom: '0.5in',
          left: '0.5in'
        }
      });
      
      return pdfBuffer as Buffer;
      
    } catch (error) {
      console.error('PDF generation error:', error);
      throw new Error('Failed to generate PDF: ' + (error as Error).message);
    } finally {
      if (browser) {
        await browser.close();
      }
    }
  }

  public static generateFilename(form: Complete104RForm): string {
    const studentName = form.studentName.replace(/[^a-zA-Z0-9]/g, '-');
    const date = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
    return `USACC-104R-${studentName}-${date}.pdf`;
  }
}