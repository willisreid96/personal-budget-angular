import { Component, OnInit, AfterViewInit, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DataService, BudgetData } from '../services/data.service';
import { Article } from '../article/article';
import * as d3 from 'd3';

@Component({
  selector: 'pb-homepage',
  standalone: true,
  imports: [Article],
  templateUrl: './homepage.html',
  styleUrls: ['./homepage.scss'],
  providers: [DataService]
})
export class HomepageComponent implements OnInit, AfterViewInit {
  private budgetData: BudgetData[] = [];
  private chartsCreated = false;

  constructor(
    private dataService: DataService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  ngAfterViewInit(): void {
    // Only run in browser environment
    if (isPlatformBrowser(this.platformId)) {
      // Wait a bit for the DOM to be ready, then create chart if data is available
      setTimeout(() => {
        this.createChartsIfReady();
      }, 200);
    }
  }

  private createChartsIfReady(): void {
    if (this.budgetData.length > 0 && !this.chartsCreated && isPlatformBrowser(this.platformId)) {
      const chartElement = document.getElementById('myChart');
      const donutElement = document.getElementById('myDonutChart');

      if (chartElement && donutElement) {
        this.createChart();
        this.createDonutChart();
        this.chartsCreated = true;
      }
    }
  }

  private loadData(): void {
    this.dataService.getBudgetData().subscribe({
      next: (data: BudgetData[]) => {
        this.budgetData = data;
        this.createChartsIfReady();
      },
      error: (error: any) => {
        console.error('Error loading budget data:', error);
        // Use default data if server is not available
        this.budgetData = [
          { title: 'Groceries', budget: 300 },
          { title: 'Entertainment', budget: 150 },
          { title: 'Utilities', budget: 200 },
          { title: 'Transportation', budget: 250 },
          { title: 'Savings', budget: 400 }
        ];
        this.createChartsIfReady();
      }
    });
  }

  private createChart(): void {
    // Only run in browser environment
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    // Check if the chart container exists
    const chartContainer = document.getElementById('myChart');
    if (!chartContainer) {
      console.warn('Chart container not found');
      return;
    }

    // Clear any existing chart
    d3.select('#myChart').selectAll('*').remove();

    const width = 400;
    const height = 400;
    const radius = Math.min(width, height) / 2;

    const svg = d3.select('#myChart')
      .append('svg')
      .attr('width', width)
      .attr('height', height)
      .append('g')
      .attr('transform', `translate(${width / 2}, ${height / 2})`);

    const color = d3.scaleOrdinal()
      .domain(this.budgetData.map(d => d.title))
      .range(['#ffcd56', '#ff6384', '#36a2eb', '#fd6c70', '#4bc0c0']);

    const pie = d3.pie<BudgetData>()
      .value((d: BudgetData) => d.budget);

    const arc = d3.arc<d3.PieArcDatum<BudgetData>>()
      .innerRadius(0)
      .outerRadius(radius);

    const arcs = svg.selectAll('.arc')
      .data(pie(this.budgetData))
      .enter()
      .append('g')
      .attr('class', 'arc');

    arcs.append('path')
      .attr('d', arc)
      .attr('fill', (d: d3.PieArcDatum<BudgetData>) => color(d.data.title) as string)
      .attr('stroke', 'white')
      .attr('stroke-width', 2);

    arcs.append('text')
      .attr('transform', (d: d3.PieArcDatum<BudgetData>) => `translate(${arc.centroid(d)})`)
      .attr('text-anchor', 'middle')
      .attr('font-size', '14px')
      .attr('fill', 'white')
      .text((d: d3.PieArcDatum<BudgetData>) => d.data.title);
  }

  private createDonutChart(): void {
    // Only run in browser environment
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    // Check if the donut chart container exists
    const chartContainer = document.getElementById('myDonutChart');
    if (!chartContainer) {
      console.warn('Donut chart container not found');
      return;
    }

    // Clear any existing chart
    d3.select('#myDonutChart').selectAll('*').remove();

    // Increased dimensions to accommodate labels
    const width = 500;
    const height = 500;
    const margin = 80;
    const radius = Math.min(width, height) / 2 - margin;
    const innerRadius = radius * 0.4; // Creates the donut hole

    // Calculate total for percentages
    const total = this.budgetData.reduce((sum, d) => sum + d.budget, 0);

    const svg = d3.select('#myDonutChart')
      .append('svg')
      .attr('width', width)
      .attr('height', height)
      .append('g')
      .attr('transform', `translate(${width / 2}, ${height / 2})`);

    const color = d3.scaleOrdinal()
      .domain(this.budgetData.map(d => d.title))
      .range(['#ffcd56', '#ff6384', '#36a2eb', '#fd6c70', '#4bc0c0']);

    const pie = d3.pie<BudgetData>()
      .value((d: BudgetData) => d.budget)
      .sort(null);

    const arc = d3.arc<d3.PieArcDatum<BudgetData>>()
      .innerRadius(innerRadius)
      .outerRadius(radius);

    // Adjusted label arc to be further out but within bounds
    const labelArc = d3.arc<d3.PieArcDatum<BudgetData>>()
      .innerRadius(radius + 25)
      .outerRadius(radius + 25);

    const arcs = svg.selectAll('.arc')
      .data(pie(this.budgetData))
      .enter()
      .append('g')
      .attr('class', 'arc');

    // Add animated paths
    const paths = arcs.append('path')
      .attr('fill', (d: d3.PieArcDatum<BudgetData>) => color(d.data.title) as string)
      .attr('stroke', 'white')
      .attr('stroke-width', 2);

    // Animate the donut segments
    paths.transition()
      .duration(1000)
      .attrTween('d', function(d: d3.PieArcDatum<BudgetData>) {
        const interpolate = d3.interpolate({startAngle: 0, endAngle: 0}, d);
        return (t: number) => arc(interpolate(t))!;
      });

    // Add hover effects
    paths.on('mouseover', function(event, d) {
      d3.select(this)
        .transition()
        .duration(200)
        .attr('transform', 'scale(1.05)');

      // Show tooltip
      const tooltip = d3.select('body').append('div')
        .attr('class', 'chart-tooltip')
        .style('position', 'absolute')
        .style('background', 'rgba(0, 0, 0, 0.8)')
        .style('color', 'white')
        .style('padding', '8px')
        .style('border-radius', '4px')
        .style('font-size', '12px')
        .style('pointer-events', 'none')
        .style('opacity', 0);

      const percentage = ((d.data.budget / total) * 100).toFixed(1);
      tooltip.html(`${d.data.title}<br/>$${d.data.budget}<br/>${percentage}%`)
        .style('left', (event.pageX + 10) + 'px')
        .style('top', (event.pageY - 10) + 'px')
        .transition()
        .duration(200)
        .style('opacity', 1);
    })
    .on('mouseout', function() {
      d3.select(this)
        .transition()
        .duration(200)
        .attr('transform', 'scale(1)');

      // Remove tooltip
      d3.selectAll('.chart-tooltip').remove();
    });

    // Add labels with animation and better positioning
    const labels = arcs.append('text')
      .attr('transform', (d: d3.PieArcDatum<BudgetData>) => `translate(${labelArc.centroid(d)})`)
      .attr('text-anchor', (d: d3.PieArcDatum<BudgetData>) => {
        const midAngle = d.startAngle + (d.endAngle - d.startAngle) / 2;
        return midAngle < Math.PI ? 'start' : 'end';
      })
      .attr('font-size', '12px')
      .attr('font-weight', 'bold')
      .attr('fill', '#333')
      .style('opacity', 0);


    labels.transition()
      .delay(1000)
      .duration(500)
      .style('opacity', 1)
      .each(function(d: d3.PieArcDatum<BudgetData>) {
        const text = d3.select(this);
        const title = d.data.title;
        const percentage = ((d.data.budget / total) * 100).toFixed(1);

        // Handle text wrapping for long titles
        if (title.length > 12) {
          const words = title.split(' ');
          text.append('tspan')
            .attr('x', 0)
            .attr('dy', '-0.5em')
            .text(words.slice(0, Math.ceil(words.length / 2)).join(' '));
          text.append('tspan')
            .attr('x', 0)
            .attr('dy', '1.2em')
            .text(words.slice(Math.ceil(words.length / 2)).join(' '));
          text.append('tspan')
            .attr('x', 0)
            .attr('dy', '1.2em')
            .style('font-size', '10px')
            .style('font-weight', 'normal')
            .text(`(${percentage}%)`);
        } else {
          text.text(`${title} (${percentage}%)`);
        }
      });

    // Add connecting lines from labels to segments
    const lines = arcs.append('polyline')
      .attr('fill', 'none')
      .attr('stroke', '#333')
      .attr('stroke-width', 1)
      .style('opacity', 0);

    lines.transition()
      .delay(1200)
      .duration(500)
      .style('opacity', 0.6)
      .attr('points', (d: d3.PieArcDatum<BudgetData>) => {
        const centroid = arc.centroid(d);
        const labelCentroid = labelArc.centroid(d);
        return `${centroid[0]},${centroid[1]} ${labelCentroid[0]},${labelCentroid[1]}`;
      });

    // Add center text showing total
    const centerText = svg.append('text')
      .attr('text-anchor', 'middle')
      .attr('font-size', '16px')
      .attr('font-weight', 'bold')
      .attr('fill', '#333')
      .style('opacity', 0);

    centerText.append('tspan')
      .attr('x', 0)
      .attr('y', -10)
      .text('Total Budget');

    centerText.append('tspan')
      .attr('x', 0)
      .attr('y', 15)
      .text(`$${total.toLocaleString()}`);

    centerText.transition()
      .delay(1500)
      .duration(500)
      .style('opacity', 1);
  }
}
