Add-Type -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint f);' -Name ES -Namespace W
while ($true) {
  [W.ES]::SetThreadExecutionState(0x80000003) | Out-Null
  Start-Sleep 60
}