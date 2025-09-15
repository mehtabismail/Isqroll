import React, {useEffect, useState} from 'react';
import {Platform, ScrollView, View} from 'react-native';
import {Selling, Subscription, UserProfile} from '.';
import {CustomHeader, CustomMenu} from '../../components';
import {useTheme} from '../../hooks';
import {useLazyGetSubscriptionPlansQuery} from '../../services/auth/signupApi';
import {useLazyGetUserDataByTokenQuery} from '../../services/accountSettings/userProfileService';
import {useSelector} from 'react-redux';
import {RootState} from '../../store/store';

type Props = {
  navigation: any;
};

const AccountSettingContainer = ({navigation}: Props) => {
  const {Colors, Fonts, Images, Gutters, Layout} = useTheme();
  const [selected, setSelected] = useState(0);
  const [getSubscriptionPlans, {isLoading}] =
    useLazyGetSubscriptionPlansQuery();
  const [getUserData] = useLazyGetUserDataByTokenQuery();

  const token = useSelector((state: RootState) => state?.auth?.token);

  useEffect(() => {
    getSubscriptionPlans('');
    !!token && getUserData('');
  }, []);
  return (
    <View style={[Layout.fill, {backgroundColor: Colors.white}]}>
      <CustomHeader
        title={t('common:account_setting')}
        navigation={navigation}
      />
      <View style={[Gutters.smallHPadding, Layout.selfCenter]}>
        {Platform.OS == 'ios' ? (
          <CustomMenu
            data={[
              {key: t('common:general'), valaue: '0'},
              {key: t('common:payment_option'), valaue: '1'},
            ]}
            cutomStyle={[
              Gutters.smallVMargin,
              {backgroundColor: Colors.gray_C9C9C9},
            ]}
            textStyle={[
              Fonts.poppinMed16,
              {
                textAlign: 'center',
                color: Colors.white,
              },
            ]}
            selected={selected}
            setSelected={setSelected}
          />
        ) : (
          <CustomMenu
            data={[
              {key: t('common:general'), valaue: '0'},
              {key: t('common:payment_option'), valaue: '1'},
              {key: t('common:subscription'), valaue: '2'},
            ]}
            cutomStyle={[
              Gutters.smallVMargin,
              {backgroundColor: Colors.gray_C9C9C9},
            ]}
            textStyle={[
              Fonts.poppinMed16,
              {
                textAlign: 'center',
                color: Colors.white,
              },
            ]}
            selected={selected}
            setSelected={setSelected}
          />
        )}
      </View>

      {/* <ScrollView
        keyboardShouldPersistTaps="always"
        style={[Layout.fill]}
        // contentContainerStyle={[Layout.fill, Layout.flexGrow]}
        showsVerticalScrollIndicator={false}> */}
      {selected === 0 ? (
        <UserProfile navigation={navigation} />
      ) : selected === 1 ? (
        <Selling />
      ) : (
        <Subscription />
      )}
      {/* </ScrollView> */}
    </View>
  );
};

export default AccountSettingContainer;
