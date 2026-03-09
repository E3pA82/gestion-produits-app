import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  ScrollView,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BarChart, PieChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;

const Charts = ({ stats, visible, onClose }) => {

  if (!stats) {
    return null;
  }

  const { montant_min, montant_max, montant_total } = stats;

  const barData = {
    labels: ['Min', 'Max', 'Total'],
    datasets: [
      {
        data: [
          montant_min || 0,
          montant_max || 0,
          montant_total || 0,
        ],
      },
    ],
  };

  const autres = Math.max(0, montant_total - montant_min - montant_max);
  
  const pieData = [
    {
      name: 'Min',
      montant: montant_min || 0,
      color: '#4ade80',
      legendFontColor: '#fff',
      legendFontSize: 12,
    },
    {
      name: 'Max',
      montant: montant_max || 0,
      color: '#f59e0b',
      legendFontColor: '#fff',
      legendFontSize: 12,
    },
    {
      name: 'Autres',
      montant: autres,
      color: '#3b82f6',
      legendFontColor: '#fff',
      legendFontSize: 12,
    },
  ];

  const pieDataFiltered = pieData.filter(item => item.montant > 0);

  const chartConfig = {
    backgroundColor: '#16213e',
    backgroundGradientFrom: '#16213e',
    backgroundGradientTo: '#0f3460',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(233, 69, 96, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    barPercentage: 0.7,
  };

  const formatMontant = (montant) => {
    if (montant >= 1000000) {
      return (montant / 1000000).toFixed(1) + 'M';
    } else if (montant >= 1000) {
      return (montant / 1000).toFixed(1) + 'K';
    }
    return montant.toFixed(0);
  };

  const formatFullMontant = (montant) => {
    return montant.toLocaleString('fr-FR');
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <View style={styles.header}>
          <Text style={styles.title}>Graphiques des Montants</Text>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Ionicons name="close" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          
          <View style={styles.chartContainer}>
            <Text style={styles.chartTitle}>Histogramme des Montants</Text>
            <Text style={styles.chartSubtitle}>Comparaison Min / Max / Total</Text>
            
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <BarChart
                data={barData}
                width={screenWidth - 40}
                height={250}
                chartConfig={chartConfig}
                style={styles.chart}
                showValuesOnTopOfBars={true}
                fromZero={true}
                withInnerLines={true}
                segments={4}
              />
            </ScrollView>

            <View style={styles.legendContainer}>
              <View style={styles.legendItem}>
                <View style={[styles.legendColor, { backgroundColor: '#4ade80' }]} />
                <Text style={styles.legendText}>Min: {formatMontant(montant_min)} MGA</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendColor, { backgroundColor: '#f59e0b' }]} />
                <Text style={styles.legendText}>Max: {formatMontant(montant_max)} MGA</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendColor, { backgroundColor: '#e94560' }]} />
                <Text style={styles.legendText}>Total: {formatMontant(montant_total)} MGA</Text>
              </View>
            </View>
          </View>

          <View style={styles.chartContainer}>
            <Text style={styles.chartTitle}>Repartition des Montants</Text>
            <Text style={styles.chartSubtitle}>Distribution en pourcentage</Text>
            
            {pieDataFiltered.length > 0 ? (
              <PieChart
                data={pieDataFiltered}
                width={screenWidth - 40}
                height={220}
                chartConfig={chartConfig}
                accessor="montant"
                backgroundColor="transparent"
                paddingLeft="15"
                absolute={false}
                hasLegend={true}
                style={styles.chart}
              />
            ) : (
              <View style={styles.noDataContainer}>
                <Ionicons name="pie-chart-outline" size={50} color="#a0a0b0" />
                <Text style={styles.noDataText}>Pas assez de donnees</Text>
              </View>
            )}

            <View style={styles.detailsContainer}>
              <Text style={styles.detailsTitle}>Details :</Text>
              <Text style={styles.detailsText}>
                Montant Minimum : {formatFullMontant(montant_min)} MGA
              </Text>
              <Text style={styles.detailsText}>
                Montant Maximum : {formatFullMontant(montant_max)} MGA
              </Text>
              <Text style={styles.detailsText}>
                Autres montants : {formatFullMontant(autres)} MGA
              </Text>
              <Text style={[styles.detailsText, styles.totalText]}>
                Total : {formatFullMontant(montant_total)} MGA
              </Text>
            </View>
          </View>

          <View style={styles.summaryContainer}>
            <Text style={styles.summaryTitle}>Resume</Text>
            <View style={styles.summaryRow}>
              <View style={styles.summaryCard}>
                <Ionicons name="swap-vertical" size={24} color="#8b5cf6" />
                <Text style={styles.summaryLabel}>Ecart</Text>
                <Text style={styles.summaryValue}>
                  {formatFullMontant(montant_max - montant_min)} MGA
                </Text>
              </View>
              <View style={styles.summaryCard}>
                <Ionicons name="cube" size={24} color="#4ade80" />
                <Text style={styles.summaryLabel}>Produits</Text>
                <Text style={styles.summaryValue}>{stats.nombre_produits}</Text>
              </View>
            </View>
            {stats.nombre_produits > 0 && (
              <View style={[styles.summaryCard, { marginHorizontal: 0 }]}>
                <Ionicons name="calculator" size={24} color="#3b82f6" />
                <Text style={styles.summaryLabel}>Moyenne par produit</Text>
                <Text style={styles.summaryValue}>
                  {formatFullMontant(Math.round(montant_total / stats.nombre_produits))} MGA
                </Text>
              </View>
            )}
          </View>

        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 50,
    backgroundColor: '#16213e',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#e94560',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e94560',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
    padding: 15,
  },
  chartContainer: {
    backgroundColor: '#16213e',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 5,
  },
  chartSubtitle: {
    fontSize: 12,
    color: '#a0a0b0',
    textAlign: 'center',
    marginBottom: 15,
  },
  chart: {
    borderRadius: 10,
    marginVertical: 10,
  },
  legendContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#0f3460',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 3,
    marginRight: 5,
  },
  legendText: {
    color: '#a0a0b0',
    fontSize: 10,
  },
  noDataContainer: {
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataText: {
    color: '#a0a0b0',
    fontSize: 14,
    marginTop: 10,
  },
  detailsContainer: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#0f3460',
  },
  detailsTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  detailsText: {
    color: '#a0a0b0',
    fontSize: 13,
    marginBottom: 5,
  },
  totalText: {
    color: '#e94560',
    fontWeight: 'bold',
    marginTop: 5,
  },
  summaryContainer: {
    backgroundColor: '#16213e',
    borderRadius: 15,
    padding: 20,
    marginBottom: 30,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
    textAlign: 'center',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#0f3460',
    borderRadius: 10,
    padding: 15,
    marginHorizontal: 5,
    alignItems: 'center',
    marginBottom: 10,
  },
  summaryLabel: {
    color: '#a0a0b0',
    fontSize: 12,
    marginTop: 8,
    marginBottom: 5,
  },
  summaryValue: {
    color: '#4ade80',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default Charts;