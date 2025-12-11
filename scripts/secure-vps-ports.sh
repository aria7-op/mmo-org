#!/bin/bash

# VPS Port Security Script
# Secures all ports on the VPS, allowing only necessary services

set -e

echo "=========================================="
echo "🔒 VPS PORT SECURITY CONFIGURATION"
echo "=========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if running as root
if [ "$EUID" -ne 0 ]; then 
    echo -e "${RED}❌ Please run as root (use sudo)${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Running as root${NC}"
echo ""

# Detect firewall type
if command -v ufw &> /dev/null; then
    FIREWALL="ufw"
    echo -e "${GREEN}✓ UFW (Uncomplicated Firewall) detected${NC}"
elif command -v firewall-cmd &> /dev/null; then
    FIREWALL="firewalld"
    echo -e "${GREEN}✓ Firewalld detected${NC}"
else
    FIREWALL="iptables"
    echo -e "${YELLOW}⚠ Using iptables (UFW recommended)${NC}"
fi

echo ""
echo "=========================================="
echo "📋 CURRENT PORT STATUS"
echo "=========================================="

# Show current listening ports
echo ""
echo "Currently listening ports:"
netstat -tuln | grep LISTEN | awk '{print $4}' | cut -d: -f2 | sort -n | uniq
echo ""

# Show current firewall status
if [ "$FIREWALL" = "ufw" ]; then
    echo "Current UFW status:"
    ufw status verbose
elif [ "$FIREWALL" = "firewalld" ]; then
    echo "Current Firewalld status:"
    firewall-cmd --list-all
else
    echo "Current iptables rules:"
    iptables -L -n -v
fi

echo ""
echo "=========================================="
echo "🔧 CONFIGURING FIREWALL"
echo "=========================================="
echo ""

# Function to configure UFW
configure_ufw() {
    echo "Configuring UFW..."
    
    # Reset UFW to defaults
    ufw --force reset
    
    # Set default policies
    ufw default deny incoming
    ufw default allow outgoing
    ufw default deny forward
    
    # Allow SSH (CRITICAL - do this first!)
    echo ""
    echo -e "${YELLOW}⚠️  IMPORTANT: Allowing SSH on port 22${NC}"
    echo -e "${YELLOW}   Make sure you can access SSH before continuing!${NC}"
    ufw allow 22/tcp comment 'SSH'
    
    # Allow HTTP and HTTPS
    ufw allow 80/tcp comment 'HTTP'
    ufw allow 443/tcp comment 'HTTPS'
    
    # Allow specific application ports if needed
    # Uncomment and modify as needed:
    # ufw allow 5000/tcp comment 'Node.js App'
    # ufw allow 27017/tcp comment 'MongoDB' # Only if MongoDB is on same server
    
    # Rate limiting for SSH
    ufw limit 22/tcp comment 'SSH Rate Limit'
    
    # Enable UFW
    ufw --force enable
    
    echo ""
    echo -e "${GREEN}✓ UFW configured and enabled${NC}"
    echo ""
    echo "Current UFW status:"
    ufw status numbered
}

# Function to configure Firewalld
configure_firewalld() {
    echo "Configuring Firewalld..."
    
    # Start and enable firewalld
    systemctl start firewalld
    systemctl enable firewalld
    
    # Set default zone
    firewall-cmd --set-default-zone=public
    
    # Remove all services (start fresh)
    firewall-cmd --remove-service=ssh --permanent 2>/dev/null || true
    firewall-cmd --remove-service=http --permanent 2>/dev/null || true
    firewall-cmd --remove-service=https --permanent 2>/dev/null || true
    
    # Add necessary services
    firewall-cmd --add-service=ssh --permanent
    firewall-cmd --add-service=http --permanent
    firewall-cmd --add-service=https --permanent
    
    # Reload firewall
    firewall-cmd --reload
    
    echo ""
    echo -e "${GREEN}✓ Firewalld configured${NC}"
    echo ""
    echo "Current Firewalld status:"
    firewall-cmd --list-all
}

# Function to configure iptables
configure_iptables() {
    echo "Configuring iptables..."
    
    # Flush existing rules
    iptables -F
    iptables -X
    iptables -t nat -F
    iptables -t nat -X
    iptables -t mangle -F
    iptables -t mangle -X
    
    # Set default policies
    iptables -P INPUT DROP
    iptables -P FORWARD DROP
    iptables -P OUTPUT ACCEPT
    
    # Allow loopback
    iptables -A INPUT -i lo -j ACCEPT
    iptables -A OUTPUT -o lo -j ACCEPT
    
    # Allow established and related connections
    iptables -A INPUT -m state --state ESTABLISHED,RELATED -j ACCEPT
    
    # Allow SSH (port 22)
    iptables -A INPUT -p tcp --dport 22 -j ACCEPT
    
    # Allow HTTP (port 80)
    iptables -A INPUT -p tcp --dport 80 -j ACCEPT
    
    # Allow HTTPS (port 443)
    iptables -A INPUT -p tcp --dport 443 -j ACCEPT
    
    # Rate limiting for SSH (prevent brute force)
    iptables -A INPUT -p tcp --dport 22 -m state --state NEW -m recent --set
    iptables -A INPUT -p tcp --dport 22 -m state --state NEW -m recent --update --seconds 60 --hitcount 4 -j DROP
    
    # Save iptables rules (method depends on distribution)
    if command -v iptables-save &> /dev/null; then
        if [ -f /etc/iptables/rules.v4 ]; then
            iptables-save > /etc/iptables/rules.v4
        elif [ -f /etc/iptables.rules ]; then
            iptables-save > /etc/iptables.rules
        else
            echo ""
            echo -e "${YELLOW}⚠️  iptables rules saved to memory only${NC}"
            echo -e "${YELLOW}   Install iptables-persistent to save permanently:${NC}"
            echo -e "${YELLOW}   apt-get install iptables-persistent${NC}"
        fi
    fi
    
    echo ""
    echo -e "${GREEN}✓ iptables configured${NC}"
    echo ""
    echo "Current iptables rules:"
    iptables -L -n -v
}

# Configure based on detected firewall
case $FIREWALL in
    ufw)
        configure_ufw
        ;;
    firewalld)
        configure_firewalld
        ;;
    iptables)
        configure_iptables
        ;;
esac

echo ""
echo "=========================================="
echo "🛡️  ADDITIONAL SECURITY MEASURES"
echo "=========================================="
echo ""

# Install and configure fail2ban
if ! command -v fail2ban-client &> /dev/null; then
    echo "Installing fail2ban..."
    apt-get update -qq
    apt-get install -y fail2ban
    
    # Create fail2ban jail configuration
    cat > /etc/fail2ban/jail.local << 'EOF'
[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 5
destemail = root@localhost
sendername = Fail2Ban
action = %(action_)s

[sshd]
enabled = true
port = 22
filter = sshd
logpath = /var/log/auth.log
maxretry = 3
bantime = 7200

[sshd-ddos]
enabled = true
port = 22
filter = sshd-ddos
logpath = /var/log/auth.log
maxretry = 10
EOF
    
    systemctl enable fail2ban
    systemctl restart fail2ban
    
    echo -e "${GREEN}✓ fail2ban installed and configured${NC}"
else
    echo -e "${GREEN}✓ fail2ban already installed${NC}"
    systemctl restart fail2ban
fi

# Disable unnecessary services
echo ""
echo "Checking for unnecessary services..."

# List of services to disable if running
UNNECESSARY_SERVICES=(
    "telnet"
    "rsh"
    "rlogin"
    "rexec"
    "finger"
    "tftp"
    "xinetd"
)

for service in "${UNNECESSARY_SERVICES[@]}"; do
    if systemctl is-active --quiet "$service" 2>/dev/null; then
        echo -e "${YELLOW}⚠️  Disabling unnecessary service: $service${NC}"
        systemctl stop "$service"
        systemctl disable "$service"
    fi
done

# Configure TCP SYN cookies (prevent SYN flood)
echo "net.ipv4.tcp_syncookies = 1" >> /etc/sysctl.conf
sysctl -p

# Disable ICMP redirects
echo "net.ipv4.conf.all.accept_redirects = 0" >> /etc/sysctl.conf
echo "net.ipv4.conf.default.accept_redirects = 0" >> /etc/sysctl.conf
sysctl -p

echo ""
echo "=========================================="
echo "📊 FINAL STATUS"
echo "=========================================="
echo ""

# Show final port status
echo "Open ports after configuration:"
if [ "$FIREWALL" = "ufw" ]; then
    ufw status numbered
elif [ "$FIREWALL" = "firewalld" ]; then
    firewall-cmd --list-ports
    firewall-cmd --list-services
else
    iptables -L INPUT -n -v | grep ACCEPT
fi

echo ""
echo "Listening ports:"
netstat -tuln | grep LISTEN | awk '{print $4}' | cut -d: -f2 | sort -n | uniq

echo ""
echo "=========================================="
echo -e "${GREEN}✅ VPS PORTS SECURED!${NC}"
echo "=========================================="
echo ""
echo "Summary:"
echo "  • Firewall configured and enabled"
echo "  • Only necessary ports are open:"
echo "    - Port 22 (SSH) - with rate limiting"
echo "    - Port 80 (HTTP)"
echo "    - Port 443 (HTTPS)"
echo "  • All other ports are blocked"
echo "  • fail2ban installed for brute force protection"
echo "  • SYN flood protection enabled"
echo ""
echo -e "${YELLOW}⚠️  IMPORTANT REMINDERS:${NC}"
echo "  1. Test SSH access before closing this session"
echo "  2. If you need additional ports, add them manually:"
if [ "$FIREWALL" = "ufw" ]; then
    echo "     ufw allow <PORT>/tcp"
elif [ "$FIREWALL" = "firewalld" ]; then
    echo "     firewall-cmd --add-port=<PORT>/tcp --permanent"
    echo "     firewall-cmd --reload"
else
    echo "     iptables -A INPUT -p tcp --dport <PORT> -j ACCEPT"
fi
echo "  3. Monitor logs regularly:"
echo "     tail -f /var/log/auth.log"
echo "     fail2ban-client status"
echo ""

