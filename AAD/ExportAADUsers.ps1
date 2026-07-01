<#
.SYNOPSIS
    Exports enabled member users from Azure AD to a CSV file, including manager details.

.DESCRIPTION
    Retrieves all enabled, member-type Azure AD users, looks up each user's manager
    via Get-AzureADUserManager, and writes DisplayName, UserPrincipalName, JobTitle,
    Department, Office and manager details to a CSV report.

.PREREQUISITES
    - AzureAD module installed (Install-Module AzureAD)
    - Directory read permissions in Azure AD
    - Write access to the output folder (C:\ExportData by default)

.EXAMPLE
    PS> .\ExportAADUsers.ps1
    Connects to Azure AD (prompting for credentials) and writes the user export
    to C:\ExportData\AAD_USERS.csv.

.NOTES
    Update $path below to change the output location.
#>

# Connect to Azure
Connect-AzureAD

$path = 'C:\ExportData\AAD_USERS.csv' 

# Get the basic list of users
$Users = Get-AzureADUser -All $true -Filter "AccountEnabled eq true and UserType eq 'Member'"
$UserDetails = @()

# For each user retrieve the details (hidden in extended properties)

$logText = 'Found ' + $Users.Count + " Users "
Write-Host $logText -f Green

for($i = 0; $i -le $Users.Count -1; $i++) {

    $managerName = ""
    $managerUserPrincipalName = ""
    $managerDepartment = ""

    $user = $Users[$i] | Select-Object -Property *

    $logText = "  " + ($i + 1) + "/" + $Users.Count + " ... " + $user.ObjectId + " - " + $user.UserPrincipalName
    Write-Host $logText -f Yellow

    if ($user.UserPrincipalName)
    {
        $manager = Get-AzureADUserManager -ObjectId  $user.UserPrincipalName
        $managerName = $manager.DisplayName
        $managerUserPrincipalName = $manager.UserPrincipalName
        $managerDepartment = $manager.Department
    }

    $UserDetails += [PSCustomObject] @{
        ObjectId = $user.ObjectId
        DisplayName = $user.DisplayName
        UserPrincipalName = $user.UserPrincipalName
        JobTitle = $user.JobTitle
        Department = $user.Department
        Office = $user.PhysicalDeliveryOfficeName
        ManagerDisplayName = $managerName
        ManagerUserPrincipalName = $managerUserPrincipalName
        ManagerDepartment = $managerDepartment
    }
}

try {
    $UserDetails | Export-Csv -Path $path -NoTypeInformation
    Write-Host "Exported all user details" -ForegroundColor Green
} 
catch {
    Write-Host "$error" -ForegroundColor red
}
