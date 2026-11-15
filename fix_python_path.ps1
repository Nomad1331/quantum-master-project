$pyDir = 'C:\Users\Ahmed\AppData\Local\Programs\Python\Python312'
$scriptsDir = 'C:\Users\Ahmed\AppData\Local\Programs\Python\Python312\Scripts'
$userPath = [Environment]::GetEnvironmentVariable('PATH', 'User')

$newPath = $userPath
if ($newPath -notlike "*$pyDir*") {
    $newPath = "$pyDir;$newPath"
}
if ($newPath -notlike "*$scriptsDir*") {
    $newPath = "$scriptsDir;$newPath"
}

[Environment]::SetEnvironmentVariable('PATH', $newPath, 'User')
Write-Output "User PATH updated successfully."
