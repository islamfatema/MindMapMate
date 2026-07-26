import 'package:flutter/material.dart';

class RecentActivity extends StatelessWidget {
  const RecentActivity({super.key});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          "Recent Activity",
          style: TextStyle(
            color: Colors.white,
            fontSize: 24,
            fontWeight: FontWeight.bold,
          ),
        ),

        const SizedBox(height: 20),

        const _ActivityTile(
          icon: Icons.chat,
          title: "ASTRA AI Chat",
          subtitle: "You asked about Flutter Dashboard",
          color: Color(0xff7C3AED),
        ),

        const SizedBox(height: 12),

        const _ActivityTile(
          icon: Icons.account_balance_wallet,
          title: "FARU Income AI",
          subtitle: "Income mission created",
          color: Color(0xff16A34A),
        ),

        const SizedBox(height: 12),

        const _ActivityTile(
          icon: Icons.image,
          title: "AI Image",
          subtitle: "Generated a logo",
          color: Color(0xffEC4899),
        ),

        const SizedBox(height: 12),

        const _ActivityTile(
          icon: Icons.code,
          title: "AI Coding",
          subtitle: "Flutter code generated",
          color: Color(0xff2563EB),
        ),
      ],
    );
  }
}

class _ActivityTile extends StatelessWidget {
  final IconData icon;
  final String title;
  final String subtitle;
  final Color color;

  const _ActivityTile({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: const Color(0xff161B2F),
        borderRadius: BorderRadius.circular(20),
      ),
      child: Row(
        children: [
          CircleAvatar(
            radius: 24,
            backgroundColor: color.withValues(alpha: .15),
            child: Icon(icon, color: color),
          ),

          const SizedBox(width: 16),

          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: const TextStyle(
                    color: Colors.white,
                    fontWeight: FontWeight.bold,
                    fontSize: 16,
                  ),
                ),
                const SizedBox(height: 4),
                Text(subtitle, style: const TextStyle(color: Colors.white70)),
              ],
            ),
          ),

          const Icon(Icons.arrow_forward_ios, color: Colors.white38, size: 16),
        ],
      ),
    );
  }
}
