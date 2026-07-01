<#
.SYNOPSIS
    Disallows guest access on a list of Office 365 (Azure AD) unified groups.

.DESCRIPTION
    For each group email listed in a text file, looks up the group's Azure AD
    object, removes any existing "group.unified.guest" directory setting, and
    applies a new one with AllowToAddGuests set to $False, preventing guests
    from being added to that group.

.PREREQUISITES
    - AzureADPreview module installed (Install-Module AzureADPreview)
    - Global Administrator or Groups Administrator role in Azure AD
    - A text file at $listOfGroupEmails containing one group email per line
      (e.g. groupemail@tenant.onmicrosoft.com)

.EXAMPLE
    PS> .\DisallowGuestAccessForGroups.ps1
    Connects to Azure AD (prompting for credentials), reads
    C:\Temp\GROUPS_ALL.txt, and disables guest access for each listed group.

.NOTES
    Update $listOfGroupEmails below before running.
#>

$listOfGroupEmails = "C:\Temp\GROUPS_ALL.txt"

Import-Module AzureADPreview
Connect-AzureAD

# define a new template with the extra property on it
$template = Get-AzureADDirectorySettingTemplate | ? {$_.displayname -eq "group.unified.guest"}

# define a new template with the extra property on it
$templateWithSettingAllowGuestsFalse = $template.CreateDirectorySetting()
$templateWithSettingAllowGuestsFalse["AllowToAddGuests"] = $False

function DisableGuestUsers($groupEmail)
{
    #get the specific Group
    Write-host -f Yellow "... Group :"$groupEmail

    $groupID = (Get-AzureADGroup -SearchString $groupEmail).ObjectId
    $currentSettings = Get-AzureADObjectSetting -TargetObjectId $groupID -TargetType Groups

    if ($currentSettings -ne $null)
    {
        Remove-AzureADObjectSetting -Id $currentSettings.Id -TargetObjectId $groupID -TargetType Groups
        Write-host -f Red "!! Removed previous settings !!"
    }

    $newSetting = New-AzureADObjectSetting -TargetType Groups -TargetObjectId $groupID -DirectorySetting $templateWithSettingAllowGuestsFalse
    Write-host -f Green "      *DONE*"

    # Get-AzureADObjectSetting -TargetObjectId $groupID -TargetType Groups | fl Values

}

$office365Groups = Get-Content $listOfGroupEmails

foreach ($grpEmail in $office365Groups){
    DisableGuestUsers -groupEmail $grpEmail
    Write-host "      "
}
