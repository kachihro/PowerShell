<#
.SYNOPSIS
    Reports all SharePoint Online site collections that have external sharing enabled.

.DESCRIPTION
    Connects to the SharePoint Online admin center, retrieves every tenant
    site collection, and filters for those whose SharingCapability is not
    'Disabled'. Matching sites (URL, Title, SharingCapability, Template,
    RelatedGroupId) are exported to a CSV report.

.PREREQUISITES
    - SharePointPnPPowerShellOnline (or PnP.PowerShell) module installed
    - SharePoint Online admin credentials (interactive web login)

.EXAMPLE
    PS> .\FindSitesWithExternalSharing.ps1
    Prompts for web login, then writes all sites with external sharing
    enabled to C:\Temp\Sites-ExternalSharing.csv.

.NOTES
    Update $orgName below to match your tenant before running.
#>

$orgName = "TENANT"
$outputFile = "C:\Temp\Sites-ExternalSharing.csv"

#Delete the Output File, if exists
if (Test-Path $outputFile) { Remove-Item $outputFile }

$adminUrl = "https://$orgName-admin.sharepoint.com" 
Connect-PnPOnline $adminUrl -UseWebLogin

$sites = Get-PnPTenantSite | select Url, Title, SharingCapability, Template, RelatedGroupId

foreach ($s in $sites){
    $logDetails = @()

    Write-host -f Yellow "Checking :"$s.Url

    if ($s.SharingCapability -ne 'Disabled')
    {
        Write-host -f Magenta ".... "$s.SharingCapability
        $logDetails += [PSCustomObject] @{
                            SiteUrl = $s.Url
                            SiteTitle = $s.Title
                            SharingCapability = $s.SharingCapability
                            SiteTemplate = $s.Template
                            RelatedGroupId = $s.RelatedGroupId
                        }

        $logDetails | Export-CSV $outputFile -NoTypeInformation -Append

    }
}

