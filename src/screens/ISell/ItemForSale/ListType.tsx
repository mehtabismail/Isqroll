import i18next from 'i18next';
import React from 'react';
import {TouchableOpacity, View} from 'react-native';
import {CustomRadioButton, TextMedium} from '../../../components';
import {useTheme} from '../../../hooks';

type Props = {selected: number; setSelected: CallableFunction};

const ListType = ({selected, setSelected}: Props) => {
  const {Colors, Images, Fonts, Gutters, Layout} = useTheme();
  return (
    <View style={[Layout.fullWidth, Gutters.smallVMargin]}>
      {[t('common:auction_items'), t('common:fixed_price_offers')]?.map(
        (item, index) => {
          return (
            <TouchableOpacity
              onPress={() => setSelected(index)}
              style={[
                Layout.fullWidth,
                i18next.language === 'en' ? Layout.row : Layout.rowReverse,
                Layout.alignItemsCenter,
                Layout.justifyContentBetween,
                Gutters.tinyBMargin,
                Gutters.smallHPadding,
                {
                  height: 80,
                  backgroundColor:
                    selected === index
                      ? Colors.lightGreen_DBF5EC
                      : 'transparent',
                  borderWidth: 1,
                  borderColor:
                    selected === index
                      ? Colors.primary
                      : Colors.dark_gray_676C6A,
                  borderRadius: 6,
                },
              ]}
              key={index}>
              <TextMedium
                text={item}
                textStyle={[
                  Fonts.poppinMed20,
                  {
                    color:
                      selected === index
                        ? Colors.primary
                        : Colors.dark_gray_676C6A,
                  },
                ]}
              />
              <View style={[Gutters.tinyTMargin]}>
                <CustomRadioButton
                  index={index}
                  selected={selected}
                  setSelected={setSelected}
                  customRadioStyle={[
                    {
                      width: 28,
                      height: 28,
                      borderWidth: 2,
                      borderColor:
                        selected === index
                          ? Colors.primary
                          : Colors.dark_gray_676C6A,
                    },
                  ]}
                  innerCircle={[{width: 14, height: 14}]}
                />
              </View>
            </TouchableOpacity>
          );
        },
      )}
    </View>
  );
};

export default ListType;
