<#
.SYNOPSIS
    Bulk-creates dummy/test Azure AD users from a CSV file.

.DESCRIPTION
    Reads a CSV of first/last names and creates a corresponding Azure AD user
    for each row via New-AzureADUser, deriving the UserPrincipalName, mail
    nickname, department and office from the supplied name. Useful for
    populating a test/demo tenant with sample accounts.

    Used this script as a basis - thanks JUDE_PERERA
    https://gallery.technet.microsoft.com/scriptcenter/Dummy-Active-Directory-46883818

.PREREQUISITES
    - AzureAD module installed (Install-Module AzureAD)
    - Global Administrator or User Administrator role in Azure AD
    - A CSV file at $importFile with "fname" and "lname" columns (see userlist.csv)

.EXAMPLE
    PS> .\AADUserGenerator.ps1
    Connects to Azure AD (prompting for credentials), imports C:\Temp\userlist.csv,
    and creates one Azure AD user per row.

.NOTES
    Update $domain, $city and $company below before running.
#>

$importFile = "C:\Temp\userlist.csv"

# set values for Domain, City, Company 
# department and office will be different - with the usernames
$domain = "tenant.onmicrosoft.com"      # *** CHANGE HERE
$city = "Melbourne"                     
$company = "Hyper Mega Global Enterprises .NET"

Connect-AzureAD 

$userlist = Import-Csv $importFile

$PasswordProfile = New-Object -TypeName Microsoft.Open.AzureAD.Model.PasswordProfile
$PasswordProfile.Password = $city +"2020!"

$i=0
foreach ($user in $userlist)
{
    $name = $user.fname.Trim()+" "+$user.lname.Trim()
    $upn = $user.fname.Trim()+"."+$user.lname[0]+"@"+$domain
    $sam = $user.fname.Trim()+"."+$user.lname[0]

    $department = "DPT-" + $user.fname.Trim()
    $office = "OFFICE-" + $user.lname

    New-AzureADUser -PasswordProfile $PasswordProfile -City $city -Company $company -PhysicalDeliveryOfficeName $office -mailNickname $sam -Department $department -DisplayName $name -AccountEnabled $true -GivenName $user.fname -Surname $user.lname -UserPrincipalName $upn

    Write-Host Created user : $name

    $i++
}

