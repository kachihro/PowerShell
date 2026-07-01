<#
.SYNOPSIS
    Lists custom SharePoint add-ins (apps) installed across all site collections in a tenant.

.DESCRIPTION
    Connects to the SharePoint Online admin center, then enumerates both
    "modern" group-connected site collections (Template GROUP#0) and all
    classic site collections, connecting to each in turn and listing every
    installed app instance via Get-PnPAppInstance.

.PREREQUISITES
    - SharePointPnPPowerShellOnline (or PnP.PowerShell) module installed
    - SharePoint Online admin or site collection administrator credentials

.EXAMPLE
    PS> .\FindCustomApps.ps1
    Prompts for credentials, then prints "<siteUrl> - <appTitle>" for every
    installed app across every site collection in the tenant.

.NOTES
    Update $orgName below to match your tenant before running.
#>

$cred = Get-Credential

$orgName = "TENANT"
$adminUrl = "https://$orgName-admin.sharepoint.com" 
Connect-PnPOnline $adminUrl -Credentials $cred

function ListApps ($url)
{    
   Connect-PnPOnline -Url $url -Credentials $cred    
   $apps = Get-PnPAppInstance
   foreach ($app in $apps)    
   {        
      $logLine = $url + " - " + $app.Title        
      $logLine    
   }
}

#get a list of group sites
$groupSiteCollections = Get-PnPTenantSite -Template GROUP#0
foreach ($sc in $groupSiteCollections) { ListApps $sc.Url }

#get a list of classic sites
$classicSiteCollections = Get-PnPTenantSite 
foreach ($sc in $classicSiteCollections) { ListApps $sc.Url }
