param([string]$Out,[int]$Ms)
Add-Type @'
using System;using System.Collections.Generic;using System.Runtime.InteropServices;using System.Text;
public class BbvW{delegate bool P(IntPtr h,IntPtr l);[DllImport("user32.dll")]static extern bool EnumWindows(P p,IntPtr l);[DllImport("user32.dll")]static extern bool IsWindowVisible(IntPtr h);[DllImport("user32.dll")]static extern uint GetWindowThreadProcessId(IntPtr h,out uint p);[DllImport("user32.dll",CharSet=CharSet.Unicode)]static extern int GetClassName(IntPtr h,StringBuilder s,int n);
public static List<string> All(){var r=new List<string>();EnumWindows((h,l)=>{if(IsWindowVisible(h)){uint p;GetWindowThreadProcessId(h,out p);var s=new StringBuilder(200);GetClassName(h,s,200);r.Add(h+"|"+p+"|"+s);}return true;},IntPtr.Zero);return r;}}
'@
$seen=@{};foreach($w in [BbvW]::All()){$seen[$w]=1}
[IO.File]::WriteAllText("$Out.ready",'1');$new=@();$n=0;$sw=[Diagnostics.Stopwatch]::StartNew()
while($sw.ElapsedMilliseconds -lt $Ms){foreach($w in [BbvW]::All()){if(!$seen[$w]){$seen[$w]=1;$p=[int]$w.Split('|')[1];$new+=[pscustomobject]@{at=$sw.ElapsedMilliseconds;w=$w;name=(Get-Process -Id $p -EA 0).ProcessName}}};$n++;Start-Sleep -Milliseconds 15}
[IO.File]::WriteAllText($Out,(ConvertTo-Json -InputObject @{polls=$n;new=@($new)} -Depth 4))
