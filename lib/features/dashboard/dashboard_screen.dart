import 'package:flutter/material.dart';

import 'widgets/dashboard_header.dart';
import 'widgets/astra_hero.dart';
import 'widgets/faru_income_card.dart';
import 'widgets/quick_services.dart';
import 'widgets/mission_card.dart';
import 'widgets/stats_card.dart';
import 'widgets/recent_activity.dart';

class DashboardScreen extends StatelessWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xff0B1020),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(20),
          child: Column(
            children: [
              DashboardHeader(),

              SizedBox(height: 25),

              AstraHero(),

              SizedBox(height: 25),

              FaruIncomeCard(),

              SizedBox(height: 25),

              QuickServices(),

              SizedBox(height: 25),

              MissionCard(),

              SizedBox(height: 25),

              StatsCard(),

              SizedBox(height: 25),

              RecentActivity(),
            ],
          ),
        ),
      ),
    );
  }
}
