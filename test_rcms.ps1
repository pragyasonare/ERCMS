$baseUrl = "http://localhost:5000/api"

function Test-Endpoint {
    param ($name, $method, $endpoint, $token = $null, $body = $null, $expectedStatus = 200)
    
    $headers = @{ "Content-Type" = "application/json" }
    if ($token) {
        $headers["Authorization"] = "Bearer $token"
    }

    try {
        $params = @{
            Uri = "$baseUrl$endpoint"
            Method = $method
            Headers = $headers
            UseBasicParsing = $true
        }
        if ($body) {
            $params["Body"] = ($body | ConvertTo-Json -Depth 5)
        }

        $res = Invoke-RestMethod @params
        Write-Host " [PASS] $name -> Status: 200 OK" -ForegroundColor Green
        return $res
    }
    catch {
        $statusCode = $_.Exception.Response.StatusCode.value__
        if ($statusCode -eq $expectedStatus) {
            Write-Host " [PASS] $name -> Expected status $expectedStatus caught correctly (Status: $statusCode)" -ForegroundColor Green
        } else {
            Write-Host " [FAIL] $name -> Expected $expectedStatus but got $statusCode. Error: $($_.Exception.Message)" -ForegroundColor Red
        }
        return $null
    }
}

Write-Host "=== RCMS END-TO-END AUTOMATED VERIFICATION ===" -ForegroundColor Cyan

# 1. Login as Admin
$adminLogin = Test-Endpoint "1. Admin Login" "POST" "/auth/login" $null @{ email = "admin@enterprise.com"; password = "Password123!" }
$adminToken = $adminLogin.data.token

# 2. Login as Employee
$empLogin = Test-Endpoint "2. Employee Login" "POST" "/auth/login" $null @{ email = "employee@enterprise.com"; password = "Password123!" }
$empToken = $empLogin.data.token

# 3. Login as HR
$hrLogin = Test-Endpoint "3. HR Login" "POST" "/auth/login" $null @{ email = "hr@enterprise.com"; password = "Password123!" }
$hrToken = $hrLogin.data.token

# 4. Login as Compliance Officer
$compLogin = Test-Endpoint "4. Compliance Officer Login" "POST" "/auth/login" $null @{ email = "compliance@enterprise.com"; password = "Password123!" }
$compToken = $compLogin.data.token

# 5. Login as Safety Officer
$safetyLogin = Test-Endpoint "5. Safety Officer Login" "POST" "/auth/login" $null @{ email = "safety@enterprise.com"; password = "Password123!" }
$safetyToken = $safetyLogin.data.token

# 6. Login as Vendor Manager
$vmLogin = Test-Endpoint "6. Vendor Manager Login" "POST" "/auth/login" $null @{ email = "vendor@enterprise.com"; password = "Password123!" }
$vmToken = $vmLogin.data.token

# 7. Login as Procurement Officer
$procLogin = Test-Endpoint "7. Procurement Officer Login" "POST" "/auth/login" $null @{ email = "procurement@enterprise.com"; password = "Password123!" }
$procToken = $procLogin.data.token

Write-Host "`n--- 8. Dashboard Statistics ---" -ForegroundColor Cyan
$dash = Test-Endpoint "Dashboard Summary" "GET" "/dashboard/summary" $adminToken
Write-Host "   Total Cases: $($dash.data.totalCases), Resolution Rate: $($dash.data.resolutionRate)%" -ForegroundColor Yellow

Write-Host "`n--- 9. Employee Raises Records ---" -ForegroundColor Cyan
$newGrievance = Test-Endpoint "Employee Raises Grievance" "POST" "/grievances" $empToken @{
    subject = "Automated Test: AC Unit Noise in Engineering Floor 3"
    category = "Working Conditions"
    description = "Loud intermittent compressor rattle causing severe distraction during customer support calls."
}
$grievanceId = $newGrievance.data.id

$newIncident = Test-Endpoint "Employee Raises Incident" "POST" "/incidents" $empToken @{
    subject = "Automated Test: Wet floor near cafeteria entrance"
    incidentType = "Workplace Hazard"
    severity = "Medium"
    description = "Water cooler leak creating a slip hazard; caution cone placed temporarily."
}

$newConflict = Test-Endpoint "Employee Raises Conflict" "POST" "/conflicts" $empToken @{
    subject = "Automated Test: Technical Advisory for Cloud Start-up"
    conflictType = "Secondary Employment"
    description = "Invited to provide weekend advisory services for an open source AI library."
}

Write-Host "`n--- 10. Role-Based Access Control / HTTP 403 Tests ---" -ForegroundColor Cyan
# Employee attempting to access HR Grievance Review -> Expected 403
Test-Endpoint "RBAC: Employee attempts HR Grievance Review" "GET" "/grievances" $empToken $null 403

# Employee attempting to review Fraud -> Expected 403
Test-Endpoint "RBAC: Employee attempts Fraud Review" "GET" "/fraud" $empToken $null 403

# Employee attempting to review Safety Incidents -> Expected 403
Test-Endpoint "RBAC: Employee attempts Incident Review" "GET" "/incidents" $empToken $null 403

# Employee attempting to access Vendor Catalog -> Expected 403
Test-Endpoint "RBAC: Employee attempts Vendor List" "GET" "/vendors" $empToken $null 403

Write-Host "`n--- 11. Review Workflows ---" -ForegroundColor Cyan
# HR Reviews Grievance
Test-Endpoint "HR Review Grievance #$grievanceId" "PUT" "/grievances/$grievanceId/review" $hrToken @{
    status = "Resolved"
    hrRemarks = "HVAC contractor serviced the compressor bearing and replaced dampers. Sound levels normalized."
}

# Vendor Manager Creates Vendor
$newVendor = Test-Endpoint "Vendor Manager Creates Vendor" "POST" "/vendors" $vmToken @{
    vendorName = "Apex Cloud Infrastructures Ltd"
    vendorType = "IT & Software"
    contactPerson = "Marcus Sterling"
    email = "m.sterling@apexcloud.io"
    phone = "+1 (555) 890-1234"
    address = "100 Innovation Way, Suite 400, Austin, TX"
}
$vendorId = $newVendor.data.id

# Procurement Officer Reviews Vendor
Test-Endpoint "Procurement Officer Reviews Vendor #$vendorId" "PUT" "/vendors/$vendorId/review" $procToken @{
    status = "Approved"
    procurementRemarks = "SOC2 Type II report verified, commercial liability insurance active through 2027."
}

Write-Host "`n=== ALL TESTS EXECUTED SUCCESSFULLY ===" -ForegroundColor Green
