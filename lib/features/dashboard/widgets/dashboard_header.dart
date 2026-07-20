import 'package:flutter/material.dart';

import '../../../../core/widgets/farunetic_logo.dart';

class DashboardHeader extends StatelessWidget {
  const DashboardHeader({super.key});

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        const Expanded(child: FaruneticLogo(size: 58, showText: true)),

        _glassButton(Icons.search_rounded),

        const SizedBox(width: 12),

        _glassButton(Icons.notifications_none_rounded),

        const SizedBox(width: 12),

        Container(
          width: 48,
          height: 48,
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(18),
            gradient: const LinearGradient(
              colors: [Color(0xff8B5CF6), Color(0xff6D28D9)],
            ),
            boxShadow: [
              BoxShadow(
                color: Colors.deepPurple.withValues(alpha: .35),
                blurRadius: 20,
              ),
            ],
          ),
          child: const Icon(Icons.person, color: Colors.white),
        ),
      ],
    );
  }

  Widget _glassButton(IconData icon) {
    return Container(
      width: 48,
      height: 48,
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: .06),
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: Colors.white10),
      ),
      child: Icon(icon, color: Colors.white),
    );
  }
}
