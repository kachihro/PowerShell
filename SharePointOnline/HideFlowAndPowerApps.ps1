<#
.SYNOPSIS
    Hides the Power Automate (Flow) and Power Apps options from a SharePoint Online site.

.DESCRIPTION
    Connects to a single SharePoint Online site and disables the site-level
    app views and flows, which removes the "Power Automate" and "Power Apps"
    entries from list/library command bars for that site.

.PREREQUISITES
    - SharePointPnPPowerShellOnline (or PnP.PowerShell) module installed
    - Site collection administrator permissions on the target site

.EXAMPLE
    PS> .\HideFlowAndPowerApps.ps1
    Prompts for web login against the configured site URL and disables
    Power Automate / Power Apps integration for that site.

.NOTES
    Update the site URL in the Connect-PnPOnline call below before running.
    See also: https://flow.microsoft.com and https://powerapps.microsoft.com
#>

Connect-PnPOnline –Url https://<tenantname>.sharepoint.com/sites/<sitename> –UseWebLogin

$ctx = Get-PnPContext
$ctx.Site.DisableAppViews = $true;
$ctx.Site.DisableFlows = $true;
$ctx.ExecuteQuery();


# https://flow.microsoft.com
# https://powerapps.microsoft.com
