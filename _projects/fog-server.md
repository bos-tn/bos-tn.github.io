---
title: FOG Imaging Server
slug: fog-server
section: systems
hook: Network imaging server for the 30-PC Widener Esports arena, built from scratch on Ubuntu Server. Runs beside the campus DHCP service and multicasts a 457 GiB Windows image to six PCs in 75 minutes.
role: Solo, as Esports Arena Technical Manager
timeframe: May 2026 to present, in service
skills: [Systems and infrastructure, Testing and data, Modeling and programming]
tools: [FOG Project, Ubuntu Server, dnsmasq, PHP, Windows Sysprep]
hero: /assets/projects/fog-server/hero.png
hero_alt: System diagram of the FOG server's services, the arena switch, the campus DHCP server, and the seven groups of arena PCs.
docs_on_request:
  - "Imaging log extract and throughput analysis"
featured: false
order: 1
updated: 2026-11-18
published: true
---

{% assign img = '/assets/projects/fog-server/' | relative_url %}

## Overview

The Widener Esports arena runs 30 Windows PCs that need identical software, drivers, and settings, and that need a fast rebuild after an update or a broken install. I built a FOG Project imaging server from scratch on Ubuntu Server to do this over the network. A PC boots from the network, the server checks whether a task is queued for it, and the PC either receives a full disk image or boots from its own drive. The server works beside the university's DHCP service without changing it. Since 20 May 2026 it has logged 151 imaging tasks on 30 machines, and 147 of them completed. A 457 GiB image now reaches six PCs in about 75 minutes.

## Requirements

Table 1. What the server had to handle.

| Requirement | Detail |
|---|---|
| Fleet | 30 registered hosts in seven groups, plus one Golden PC used as the capture source |
| Network | University-managed subnet. Campus DHCP keeps control of IP addresses. |
| Firmware | Network boot for x64 UEFI and legacy BIOS clients |
| Image | Windows 11 with drivers and arena software, generalized with Sysprep |
| Bandwidth | Many PCs at once through the server's single 1 Gb/s port |
| Previous method | Clonezilla and DRBL |

## Server architecture

The system diagram at the top of this page shows the server's services. dnsmasq answers network boot requests and serves the boot files over TFTP. Apache and PHP 8.5 run the FOG 1.5.10 web interface and the iPXE boot menu. MariaDB 11.8 holds the host registry, image definitions, task queue, and imaging log. An NFS server exports `/images` read-only for deploys and `/images/dev` read-write for captures. The FOG Multicast Manager runs the udpcast sessions that send one image to many PCs.

The server was first built on Ubuntu Server 22.04 and later rebuilt on 26.04 LTS. I installed each FOG service as its own systemd unit. The Multicast Manager carries a drop-in that orders it after MariaDB and ties it to the database service, so it starts only once the task tables are up and restarts with the database. The replicator, scheduler, and ping services are installed but stopped.

## Network boot beside campus DHCP

The arena sits on a subnet managed by campus IT, and the campus DHCP server assigns its addresses. A second full DHCP server on that subnet would hand out conflicting leases. Adding boot options to the campus DHCP scope was the other route, and the arena does not control that server. dnsmasq runs in ProxyDHCP mode instead (`dhcp-range=<subnet>,proxy`). It hears the same broadcast as the campus server and answers with only a boot server and a file name, never an address. The PC merges the two offers (Figure 1).

<figure>
  <a href="{{ img }}fig-pxe-sequence.svg"><img src="{{ img }}fig-pxe-sequence.svg" alt="Sequence diagram of a network boot: DHCP broadcast, campus IP offer, dnsmasq proxy offer with the boot file, TFTP download, iPXE menu, imaging kernel, image transfer, and reboot into Windows." loading="lazy"></a>
  <figcaption>Figure 1. Network boot sequence with ProxyDHCP. Campus DHCP supplies the address and dnsmasq supplies only the boot file.</figcaption>
</figure>

The client architecture code in the DHCP request (option 93) selects the boot file. Codes 7 and 9, x64 UEFI, receive `ipxe.efi`. Legacy BIOS clients receive `undionly.kpxe`. UEFI clients also get the file name forced into option 67. dnsmasq's DNS function is off (`port=0`), so the server answers nothing on the network except boot requests. On each fleet PC I set the BIOS or UEFI boot order and storage mode so the machine boots from the network to FOG and can be reimaged.

## Image storage

The server has four SSDs (Figure 2). One holds the operating system. The other three, 232.9 GiB, 465.8 GiB, and 465.8 GiB, are pooled into one linear LVM volume of 1.14 TiB mounted at `/images`. A full fleet image takes 431 to 457 GiB on disk as a Partclone image with Zstandard compression, so the pooled volume holds two full images at once, which no single drive could. On 18 November 2026 the volume was 82% full.

<figure>
  <a href="{{ img }}fig-storage.svg"><img src="{{ img }}fig-storage.svg" alt="Diagram of four SSDs: one for the operating system and three pooled by LVM into a 1.14 TiB volume at /images, with a bar showing two images using 887 GiB and 203 GiB free." loading="lazy"></a>
  <figcaption>Figure 2. Drive layout and /images use on 18 November 2026.</figcaption>
</figure>

A linear volume has no redundancy. Losing any one of the three drives loses every stored image, though the current image can be recaptured from the Golden PC.

## Replacing the FTP layer

When a capture finishes, the image sits in `/images/dev/<MAC address>`. Stock FOG then moves it to `/images/<name>` through its FOGFTP class, which opens an FTP session to the storage node and logs in as the FOG service user. On this server the storage node is the same machine. That FTP layer failed on this server. On 20 May, the night imaging started, I tested FTP logins to the server itself, changed the vsftpd configuration several times, and checked the AppArmor profile for vsftpd. The patched class is dated 22:36 that night, and the first multi-PC deploy started 20 minutes later.

I replaced the FTP calls with local file system calls inside the same class (Figure 3). `rename()` now runs `mv`, `put()` runs `cp`, and `rmdir()` runs `rm -rf`. The method names did not change, so the rest of FOG calls them as before. Every path passes through `escapeshellarg`, so an image name with spaces or symbols cannot break the command. `rename()` clears an existing target first, so recapturing under the same name replaces the old image.

<figure>
  <a href="{{ img }}fig-ftp-fix.svg"><img src="{{ img }}fig-ftp-fix.svg" alt="Side-by-side flow: stock FOG moving a captured image over an FTP session that fails, and this server's class calling mv, cp, and rm directly, with the rename function's PHP source below." loading="lazy"></a>
  <figcaption>Figure 3. Image finalization in stock FOG and on this server, with the rewritten rename() method.</figcaption>
</figure>

Repairing the FTP service was the alternative. FTP to the same machine adds a login, a running service, and a failure point, with no benefit when the source and destination are on one disk. The cost of the patch is maintenance: a FOG upgrade replaces this file, so the change has to be reapplied after updates.

## Golden image and Sysprep

Every fleet image comes from one source PC registered as Golden. Each update cycle follows the eight steps in Figure 4. The unattend.xml file skips the Windows out-of-box setup, pins the taskbar, and sets Firefox as the default browser. After an image wipe, scripts run at boot to update drivers and apply each machine's settings. Five fleet images went into service between May and November 2026: 5-21, 7-09, 08-13, 09-20, and 11-13. The full-size captures took 68 to 71 minutes each.

<figure>
  <a href="{{ img }}fig-image-lifecycle.svg"><img src="{{ img }}fig-image-lifecycle.svg" alt="Eight-step loop: build, verify, generalize, capture, finalize, deploy, first boot, and per-PC setup, with a return path when sysprep fails." loading="lazy"></a>
  <figcaption>Figure 4. Image update cycle from the Golden PC to the fleet.</figcaption>
</figure>

Sysprep `/generalize` stops on a fatal error, and the cause appears only in `setupact.log` and `setuperr.log`. Three blockers recurred (Figure 5). Store apps installed for one user but not provisioned for all users stopped it, including Elgato Studio and the Windows App Runtime. Leftover winget cache state stopped it until the cache was cleared. Pending Windows Update work stopped it. I set up a pre-sysprep verification workflow that checks all three before Sysprep runs, so a capture follows a single Sysprep run instead of a fail-and-retry loop.

<figure>
  <a href="{{ img }}fig-sysprep-chain.svg"><img src="{{ img }}fig-sysprep-chain.svg" alt="Flowchart: sysprep fails, logs are read, and the cause is an AppX provisioning conflict, winget cache state, or a pending update, each with its fix, leading to a pre-sysprep verification step." loading="lazy"></a>
  <figcaption>Figure 5. Sysprep failure causes found on the Golden PC and the checks run before every capture.</figcaption>
</figure>

## Deployment results

FOG logs the start and finish time of every task. Figure 6 plots every session from that log. The smaller May and June images deployed in 4 to 46 minutes. The full fleet images used since July take 61 to 77 minutes for a typical session of five to seven PCs. The largest session, on 14 August, imaged 24 PCs in 135 minutes, and all 24 finished within 3 seconds of each other.

<figure>
  <a href="{{ img }}fig-imaging-timeline.svg"><img src="{{ img }}fig-imaging-timeline.svg" alt="Scatter plot of task time against date from May to November 2026, log scale. Deploy sessions are open circles sized by PC count and captures are black squares. Times rise from minutes in May to about an hour from July." loading="lazy"></a>
  <figcaption>Figure 6. Wall-clock time of every imaging session in the FOG log, 20 May to 14 November 2026.</figcaption>
</figure>

The finish times show that the sessions ran as multicast. In every full-size session the PCs finished within 1 to 3 seconds of each other, which happens when they all receive one shared stream. The throughput confirms it. For the two images still on disk, dividing image size by wall time gives the rate each PC received (Table 2, Figure 7). Seven PCs each received the 431 GiB image at 114 MB/s, a delivered total of 796 MB/s. The server's port carries at most 125 MB/s. That total is only possible because each byte crosses the wire once and every PC in the session takes it.

Table 2. Transfer rates for the two images still on disk. Image sizes from `du`: 431 GiB (09-20) and 457 GiB (11-13). 1 MB = 10⁶ bytes.

| Image | Date | Task | PCs | Wall time (min) | Per PC (MB/s) | Delivered (MB/s) |
|---|---|---|---|---|---|---|
| 09-20 | 1 Oct | Capture | 1 | 70.5 | 109 | 109 |
| 09-20 | 4 Oct | Deploy | 1 | 92.6 | 83 | 83 |
| 09-20 | 4 Oct | Deploy | 6 | 110.8 | 70 | 418 |
| 09-20 | 5 Oct | Deploy | 6 | 67.2 | 115 | 689 |
| 09-20 | 5 Oct | Deploy | 7 | 67.8 | 114 | 796 |
| 09-20 | 5 Oct | Deploy | 5 | 66.9 | 115 | 576 |
| 11-13 | 13 Nov | Capture | 1 | 71.4 | 115 | 115 |
| 11-13 | 14 Nov | Deploy | 6 | 75.5 | 108 | 650 |
| 11-13 | 14 Nov | Deploy | 6 | 77.0 | 106 | 638 |

<figure>
  <a href="{{ img }}fig-throughput.svg"><img src="{{ img }}fig-throughput.svg" alt="Bar chart of delivered image data per session. Captures and the single-PC deploy sit below the 125 MB/s port limit. Multicast sessions deliver 418 to 796 MB/s." loading="lazy"></a>
  <figcaption>Figure 7. Image data delivered per session against the 125 MB/s limit of the server's 1 Gb/s port. The hatched part of each bar is the rate one PC received.</figcaption>
</figure>

Sending the same seven copies one after another would take at least 7.2 hours even at full line rate (7 × 462.8 GB at 125 MB/s), against 67.8 minutes measured. Apart from one session, the multicast sessions ran at 85 to 92% of line rate per PC, faster than the single-PC deploy at 83 MB/s. The exception, a 6-PC session on 4 October, ran at 70 MB/s, and the log does not record why. The 25 deploys of the 09-20 image and 12 of the 11-13 image moved about 15.9 TiB of compressed image data.

## Limitations and next steps

The image volume has no redundancy, and at 82% full it cannot take a third full image. The next image means retiring one or adding a drive. The FTP patch must be reapplied after every FOG upgrade. One PC, L3, drops its switch link when 10 to 15 PCs are busy, and very large multicast sessions have also caused problems. A PC swap and a port change did not fix L3. L3 was not in the 24-PC session on 14 August. It was imaged alone afterward and took 274 minutes, twice as long as the whole session. Multi-PC sessions since October have used five to seven PCs. The log stores no transfer size per task, so throughput can only be computed for images still on the server.

## My role

I did this work alone as the arena's technical manager. I built the server, configured dnsmasq for ProxyDHCP and the UEFI and BIOS boot files, installed the FOG services as systemd units, replaced the FTP layer, and set up the storage volume. I build and maintain the Golden image and its unattend.xml, worked through the Sysprep failures, set fleet BIOS and UEFI settings for network boot, and run the imaging sessions. Campus IT owns the DHCP server, and nothing on it was changed.
